import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AgentToolRuntime, HarnessTurnParams } from "../../types";
import { fetchAgentModels, resetOpenRouterModelCache } from "../openrouterModels";

const callModel = vi.fn();
const cancel = vi.fn(async () => {});

vi.mock("@openrouter/agent", () => ({
  OpenRouter: vi.fn(function OpenRouter() {}),
  callModel: (...args: unknown[]) => callModel(...args),
  stepCountIs: vi.fn(() => "stop"),
  tool: vi.fn((definition: unknown) => definition),
}));

const { createOpenRouterHarness } = await import("../openrouterHarness");

const tools: AgentToolRuntime = {
  definitions: [
    {
      name: "get_workflow",
      title: "Get workflow",
      description: "Read the canvas",
      inputShape: {},
      readOnly: true,
    },
  ],
  execute: vi.fn(async () => ({ ok: true, text: "the canvas", summary: "Read the canvas", ops: [] })),
};

function turn(overrides: Partial<HarnessTurnParams> = {}): HarnessTurnParams {
  return {
    history: [{ role: "user", text: "earlier" }, { role: "assistant", text: "noted" }],
    prompt: "build a fox workflow",
    systemPrompt: "SYSTEM",
    tools,
    providerKeys: { openrouter: "sk-or-v1-test" },
    signal: new AbortController().signal,
    model: "deepseek/deepseek-v4.1-flash-1017",
    ...overrides,
  };
}

beforeEach(() => {
  callModel.mockReset();
  cancel.mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetOpenRouterModelCache();
});

async function rememberTextOnlyModel(): Promise<void> {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      new Response(
        JSON.stringify({
          data: [
            {
              id: "~text/only",
              name: "Text Only",
              supported_parameters: ["tools"],
              architecture: { input_modalities: ["text"] },
            },
          ],
        }),
        { status: 200 },
      ),
    ),
  );
  await fetchAgentModels("sk-or-v1-test");
}

describe("OpenRouter harness turn", () => {
  it("runs callModel with the tool runtime, system prompt, history and model", async () => {
    callModel.mockReturnValue({
      async *getFullResponsesStream() {
        yield { type: "response.output_text.delta", delta: "Done" };
        yield { type: "response.output_text.done" };
      },
      getUsage: async () => ({ inputTokens: 12, outputTokens: 3 }),
      cancel,
    });

    const harness = createOpenRouterHarness();
    const events = [];
    for await (const event of harness.runTurn(turn())) events.push(event);

    const request = callModel.mock.calls[0][1];
    expect(request.model).toBe("deepseek/deepseek-v4.1-flash-1017");
    expect(request.instructions).toBe("SYSTEM");
    expect(request.stopWhen).toBe("stop");
    expect(request.tools).toHaveLength(1);
    expect(request.input).toEqual([
      { role: "user", content: "earlier" },
      { role: "assistant", content: "noted" },
      {
        role: "user",
        content: [{ type: "input_text", text: "build a fox workflow" }],
      },
    ]);
    expect(events).toContainEqual({ type: "text-delta", id: "text", delta: "Done" });
    expect(events).toContainEqual({ type: "usage", inputTokens: 12, outputTokens: 3 });
  });

  it("sends attached images after their captions", async () => {
    callModel.mockReturnValue({
      async *getFullResponsesStream() {
        yield { type: "response.output_text.done" };
      },
      getUsage: async () => ({ inputTokens: 0, outputTokens: 0 }),
      cancel,
    });

    const harness = createOpenRouterHarness();
    for await (const _ of harness.runTurn(turn({
      images: [{ mime: "image/png", data: "aW1hZ2U=", caption: "The reference" }],
    }))) {
      // Drain.
    }

    const content = callModel.mock.calls[0][1].input.at(-1).content;
    expect(content).toContainEqual({ type: "input_text", text: "The reference" });
    expect(content).toContainEqual({ type: "input_image", detail: "auto", imageUrl: "data:image/png;base64,aW1hZ2U=" });
  });

  it("stops an image turn on a text-only model before the request", async () => {
    await rememberTextOnlyModel();
    const harness = createOpenRouterHarness();
    const events = [];
    for await (const event of harness.runTurn(turn({
      model: "~text/only",
      images: [{ mime: "image/png", data: "aW1hZ2U=", caption: "The reference" }],
    }))) {
      events.push(event);
    }

    expect(callModel).not.toHaveBeenCalled();
    expect(events[0]).toMatchObject({ type: "error", code: "bad_request" });
    expect(events[0].message).toMatch(/does not accept image input/);
  });

  it("keeps tool images out of a text-only model's context", async () => {
    await rememberTextOnlyModel();
    callModel.mockReturnValue({
      async *getFullResponsesStream() {
        yield { type: "response.output_text.done" };
      },
      getUsage: async () => ({ inputTokens: 0, outputTokens: 0 }),
      cancel,
    });

    const harness = createOpenRouterHarness();
    for await (const _ of harness.runTurn(turn({ model: "~text/only" }))) {
      // Drain.
    }

    const definition = callModel.mock.calls[0][1].tools[0] as {
      toModelOutput: (input: { output: unknown }) => { value: Array<{ type: string; text?: string }> };
    };
    const output = definition.toModelOutput({
      output: {
        ok: true,
        text: "Viewed the output",
        summary: "Viewed",
        ops: [],
        images: [{ mime: "image/png", data: "aW1hZ2U=", caption: "The output" }],
      },
    });
    expect(output.value.some((part) => part.type === "input_image")).toBe(false);
    expect(output.value.some((part) => part.type === "input_text" && /text only/.test(part.text ?? ""))).toBe(true);
  });

  it("refuses a turn without a key without calling OpenRouter", async () => {
    const harness = createOpenRouterHarness();
    const events = [];
    for await (const event of harness.runTurn(turn({ providerKeys: {} }))) events.push(event);

    expect(callModel).not.toHaveBeenCalled();
    expect(events[0]).toMatchObject({ type: "error", code: "not_signed_in" });
  });

  it("maps a provider error event to a notice", async () => {
    callModel.mockReturnValue({
      async *getFullResponsesStream() {
        yield { type: "response.failed", response: { error: { message: "Insufficient credits" } } };
      },
      getUsage: async () => ({ inputTokens: 0, outputTokens: 0 }),
      cancel,
    });

    const harness = createOpenRouterHarness();
    const events = [];
    for await (const event of harness.runTurn(turn())) events.push(event);
    expect(events[0]).toMatchObject({ type: "error", code: "usage_limit", message: "Insufficient credits" });
  });
});
