import { describe, expect, it } from "vitest";
import { createOpenRouterHarness } from "../openrouterHarness";
import { PREFERRED_OPENROUTER_MODEL, pickAgentModels } from "../openrouterModels";

const catalog = [
  {
    id: PREFERRED_OPENROUTER_MODEL,
    name: "DeepSeek: DeepSeek V4.1 Flash 1017",
    context_length: 1_048_576,
    supported_parameters: ["tools"],
    architecture: { input_modalities: ["text", "image"] },
  },
  {
    id: "~anthropic/claude-sonnet-latest",
    name: "Anthropic: Claude Sonnet Latest",
    supported_parameters: ["tools"],
    architecture: { input_modalities: ["text", "image"] },
  },
  {
    id: "~openai/gpt-astra-latest",
    name: "OpenAI: GPT Astra Latest",
    supported_parameters: ["tools"],
    architecture: { input_modalities: ["text"] },
  },
  { id: "text/only", name: "Text Only", supported_parameters: [] },
  { id: "no/tools", name: "No Tools" },
];

describe("openrouter agent models", () => {
  it("leads with the fork's preferred model, then the latest aliases, and drops non-tool models", () => {
    const models = pickAgentModels(catalog);
    expect(models[0]).toMatchObject({
      id: PREFERRED_OPENROUTER_MODEL,
      label: "DeepSeek V4.1 Flash 1017",
      isDefault: true,
      imageInput: true,
    });
    expect(models.find((model) => model.id === "~openai/gpt-astra-latest")?.imageInput).toBe(false);
    expect(models.map((model) => model.id)).toEqual([
      PREFERRED_OPENROUTER_MODEL,
      "~anthropic/claude-sonnet-latest",
      "~openai/gpt-astra-latest",
    ]);
    expect(models.some((model) => model.id === "no/tools")).toBe(false);
  });
});

describe("openrouter harness status", () => {
  const harness = (overrides = {}) =>
    createOpenRouterHarness({
      checkKey: async () => ({ ok: true }),
      getModels: async () => ({ models: pickAgentModels(catalog), fallback: false }),
      ...overrides,
    });

  it("asks for a key when none is set", async () => {
    const status = await harness().getStatus({});
    expect(status).toMatchObject({ id: "openrouter", installed: false, signedIn: false, needsKey: true, billing: "unknown" });
    expect(status.problem).toMatch(/Settings/);
  });

  it("runs on credits once the key is accepted", async () => {
    const status = await harness().getStatus({ openrouter: "sk-or-v1-test" });
    expect(status).toMatchObject({ installed: true, signedIn: true, billing: "credits" });
    expect(status.models[0].id).toBe(PREFERRED_OPENROUTER_MODEL);
    expect(status.needsKey).toBeUndefined();
  });

  it("reports a rejected key without pretending the harness is installed", async () => {
    const status = await harness({
      checkKey: async () => ({ ok: false, status: 401, message: "invalid key" }),
    }).getStatus({ openrouter: "bad" });
    expect(status).toMatchObject({ installed: true, signedIn: false, billing: "unknown", models: [] });
    expect(status.problem).toMatch(/rejected the API key/);
  });
});
