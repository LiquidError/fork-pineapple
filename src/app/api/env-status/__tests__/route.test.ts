import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "../route";

describe("GET /api/env-status", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("does not treat the example placeholders as configured keys", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "your_or_key");
    vi.stubEnv("GEMINI_API_KEY", "your_gemini_api_key_here");
    const body = (await (await GET()).json()) as { openrouter: boolean; gemini: boolean };
    expect(body.openrouter).toBe(false);
    expect(body.gemini).toBe(false);
  });

  it("reports a real key", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-or-v1-real");
    const body = (await (await GET()).json()) as { openrouter: boolean };
    expect(body.openrouter).toBe(true);
  });
});
