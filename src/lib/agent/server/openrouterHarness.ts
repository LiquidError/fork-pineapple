/**
 * The OpenRouter Agent SDK harness: runs agent turns on an OpenRouter key
 * with `@openrouter/agent`. Server-only.
 *
 * The SDK owns the tool loop: it streams a model turn, runs each tool call
 * through the same `AgentToolRuntime` the CLIs use, feeds the results back,
 * and repeats until the model stops. That means the canvas tools, their
 * cards and the graph ops in the browser are identical whichever harness
 * answers.
 *
 * There is no sign-in: the OpenRouter provider key is the credential. It is
 * read per request from the panel's provider settings (or the server's
 * OPENROUTER_API_KEY) and never leaves this module except to OpenRouter.
 */

import { OpenRouter, callModel, stepCountIs, tool, type Item } from "@openrouter/agent";
import { z } from "zod";

import type {
  AgentHarness,
  AgentHarnessStatus,
  AgentProviderKeys,
  AgentSignInStart,
  AgentToolImage,
  AgentToolResult,
  HarnessEvent,
  HarnessTurnParams,
} from "../types";
import {
  checkOpenRouterKey,
  defaultAgentModel,
  fetchAgentModels,
  modelAcceptsImages,
} from "./openrouterModels";

const LABEL = "OpenRouter";

/** Upper bound on model round-trips in one turn (the CLIs cap at 40 too). */
const MAX_TURNS = 40;

/** OpenRouter's direct image message content. */
function imagePart(image: AgentToolImage) {
  return {
    type: "input_image" as const,
    detail: "auto" as const,
    imageUrl: `data:${image.mime};base64,${image.data}`,
  };
}

/**
 * The model-facing result: its text, then each picture after its caption. A
 * text-only model gets the captions alone, so viewing outputs never fails a
 * turn on a model that cannot accept image parts.
 */
function toolOutput(result: AgentToolResult, allowImages: boolean) {
  const text = result.ok ? result.text : `${result.summary}\n\n${result.text}`;
  return {
    type: "content" as const,
    value: [
      { type: "input_text" as const, text },
      ...(result.images ?? []).flatMap((image) =>
        allowImages
          ? [
              { type: "input_text" as const, text: image.caption },
              imagePart(image),
            ]
          : [{ type: "input_text" as const, text: `${image.caption} (image not shown: this model is text only)` }],
      ),
    ],
  };
}

/** The turn's input: the chat's history as plain messages, then this turn. */
function turnInput(params: HarnessTurnParams): Item[] {
  const history: Item[] = params.history.map((message) =>
    message.role === "assistant"
      ? { role: "assistant", content: message.text }
      : { role: "user", content: message.text },
  );
  const images = params.images ?? [];
  const content = [
    { type: "input_text" as const, text: params.prompt },
    ...images.flatMap((image) => [{ type: "input_text" as const, text: image.caption }, imagePart(image)]),
  ];
  return [...history, { role: "user" as const, content }];
}

function buildTools(params: HarnessTurnParams, allowImages: boolean) {
  return params.tools.definitions.map((definition) =>
    tool({
      name: definition.name,
      description: definition.description,
      inputSchema: z.object(definition.inputShape),
      execute: async (args) => params.tools.execute(definition.name, args),
      toModelOutput: ({ output }) => toolOutput(output, allowImages),
    }),
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** A stream event as the SDK's union does not narrow cleanly across versions. */
type LooseEvent = {
  type?: string;
  delta?: string;
  item?: { type?: string; name?: string };
  error?: { message?: string };
  response?: {
    error?: { message?: string };
    usage?: { inputTokens?: number; outputTokens?: number; input_tokens?: number; output_tokens?: number };
  };
};

export function createOpenRouterHarness(overrides: { getModels?: typeof fetchAgentModels; checkKey?: typeof checkOpenRouterKey } = {}): AgentHarness {
  const getModels = overrides.getModels ?? fetchAgentModels;
  const checkKey = overrides.checkKey ?? checkOpenRouterKey;

  async function getStatus(providerKeys?: AgentProviderKeys): Promise<AgentHarnessStatus> {
    const apiKey = providerKeys?.openrouter || process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return {
        id: "openrouter",
        label: LABEL,
        installed: false,
        signedIn: false,
        billing: "unknown",
        models: [],
        signIn: { state: "idle" },
        needsKey: true,
        problem:
          "Add an OpenRouter API key in Settings → Providers. It also unlocks OpenRouter's image models in Generate Image.",
        signInCommand: "",
      };
    }

    const auth = await checkKey(apiKey);
    if (!auth.ok) {
      const rejected = auth.status === 401 || auth.status === 403;
      return {
        id: "openrouter",
        label: LABEL,
        installed: true,
        signedIn: false,
        billing: "unknown",
        models: [],
        signIn: { state: "idle" },
        problem: rejected
          ? "OpenRouter rejected the API key. Check it in Settings → Providers."
          : `${auth.message} Check the key and your connection.`,
        signInCommand: "",
      };
    }

    const { models, fallback } = await getModels(apiKey);
    return {
      id: "openrouter",
      label: LABEL,
      installed: true,
      signedIn: true,
      // OpenRouter spends its own prepaid credits; the panel names that.
      billing: "credits",
      models,
      ...(fallback ? { modelsFallback: true } : {}),
      signIn: { state: "idle" },
      signInCommand: "",
    };
  }

  async function startSignIn(): Promise<AgentSignInStart> {
    return {
      state: "failed",
      message: "OpenRouter uses an API key, not a sign-in. Add or change it in Settings → Providers.",
    };
  }

  async function cancelSignIn(): Promise<void> {
    // Nothing to cancel: there is no sign-in flow.
  }

  async function* runTurn(params: HarnessTurnParams): AsyncIterable<HarnessEvent> {
    const apiKey = params.providerKeys?.openrouter || process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      yield {
        type: "error",
        code: "not_signed_in",
        message: "No OpenRouter API key. Add one in Settings → Providers, then send again.",
      };
      return;
    }

    const client = new OpenRouter({ apiKey });
    const model = params.model || defaultAgentModel();
    const allowImages = modelAcceptsImages(model) !== false;
    if (!allowImages && (params.images?.length ?? 0) > 0) {
      yield {
        type: "error",
        code: "bad_request",
        message:
          `${model} does not accept image input. Choose a vision model in the agent menu, or remove the attached image.`,
      };
      return;
    }

    const result = callModel(client, {
      model,
      input: turnInput(params),
      instructions: params.systemPrompt,
      tools: buildTools(params, allowImages),
      stopWhen: stepCountIs(MAX_TURNS),
      signal: params.signal,
      ...(params.webAccess ? { plugins: [{ id: "web" as const }] } : {}),
    });

    let sawError = false;
    try {
      for await (const raw of result.getFullResponsesStream()) {
        const event = raw as LooseEvent;
        switch (event.type) {
          case "response.output_text.delta":
            if (event.delta) yield { type: "text-delta", id: "text", delta: event.delta };
            break;
          case "response.reasoning_text.delta":
          case "response.reasoning.delta":
            if (event.delta) yield { type: "reasoning-delta", id: "reasoning", delta: event.delta };
            break;
          case "response.output_text.done":
            yield { type: "text-end", id: "text" };
            break;
          case "response.reasoning_text.done":
          case "response.reasoning.done":
            yield { type: "reasoning-end", id: "reasoning" };
            break;
          case "response.output_item.added":
            if (event.item?.type === "function_call" && event.item.name) {
              yield { type: "tool-pending", toolName: event.item.name };
            }
            break;
          case "error":
          case "response.failed": {
            sawError = true;
            yield {
              type: "error",
              code: /credit|quota|limit/i.test(errorMessage(event.error?.message ?? event.response?.error?.message))
                ? "usage_limit"
                : "harness_error",
              message:
                event.error?.message ??
                event.response?.error?.message ??
                "OpenRouter stopped the turn with an error.",
            };
            break;
          }
          default:
            break;
        }
      }
    } catch (error) {
      if (params.signal.aborted) return;
      sawError = true;
      const message = errorMessage(error);
      yield {
        type: "error",
        code: /401|403|unauthori[sz]ed|invalid.*key/i.test(message)
          ? "not_signed_in"
          : /credit|quota|rate.?limit/i.test(message)
            ? "usage_limit"
            : "harness_error",
        message: `OpenRouter stopped the turn: ${message}`,
      };
    } finally {
      if (params.signal.aborted) {
        try {
          await result.cancel();
        } catch {
          // Already finished.
        }
      }
    }

    if (!sawError) {
      try {
        const usage = await result.getUsage();
        yield {
          type: "usage",
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
        };
      } catch {
        // Usage is a nicety; a missing total never fails a turn.
      }
    }
  }

  return {
    id: "openrouter",
    label: LABEL,
    getStatus,
    startSignIn,
    cancelSignIn,
    runTurn,
  };
}


