// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { generateWithOpenRouter } from "../openrouter";
import type { GenerationInput } from "@/lib/providers/types";

const mockFetch = vi.fn();
const input = (overrides: Partial<GenerationInput> = {}): GenerationInput => ({
  model: {
    id: "google/gemini-3-pro-image",
    name: "Nano Banana Pro",
    provider: "openrouter",
    capabilities: ["text-to-image", "image-to-image"],
    description: null,
  },
  prompt: "A small red house",
  ...overrides,
});
const success = (extra = {}) =>
  new Response(
    JSON.stringify({
      created: 1,
      data: [{ b64_json: "aW1hZ2U=", media_type: "image/png" }],
      ...extra,
    }),
  );

beforeEach(() => {
  mockFetch.mockReset();
  vi.stubGlobal("fetch", mockFetch);
});
afterEach(() => vi.unstubAllGlobals());

describe("OpenRouter Images provider", () => {
  it("sends the model, prompt and only the supported settings", async () => {
    mockFetch.mockResolvedValue(success());
    await generateWithOpenRouter("test", "test-key", input({
      parameters: {
        aspect_ratio: "16:9",
        resolution: "2K",
        quality: "high",
        output_format: "webp",
        background: "transparent",
        seed: 42,
        n: 1,
        ignored: true,
      },
    }));

    expect(mockFetch.mock.calls[0][0]).toBe("https://openrouter.ai/api/v1/images");
    expect(mockFetch.mock.calls[0][1].headers.Authorization).toBe("Bearer test-key");
    expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({
      model: "google/gemini-3-pro-image",
      prompt: "A small red house",
      response_format: "b64_json",
      aspect_ratio: "16:9",
      resolution: "2K",
      quality: "high",
      output_format: "webp",
      background: "transparent",
      seed: 42,
      n: 1,
    });
  });

  it("sends reference images as image_url content parts in order", async () => {
    mockFetch.mockResolvedValue(success());
    await generateWithOpenRouter("test", "key", input({
      images: ["data:image/png;base64,b25l", "https://example.com/two.png"],
    }));

    expect(JSON.parse(mockFetch.mock.calls[0][1].body).input_references).toEqual([
      { type: "image_url", image_url: { url: "data:image/png;base64,b25l" } },
      { type: "image_url", image_url: { url: "https://example.com/two.png" } },
    ]);
    expect(JSON.parse(mockFetch.mock.calls[0][1].body).response_format).toBe("b64_json");
  });

  it("returns the inline image and its cost", async () => {
    mockFetch.mockResolvedValue(success({ usage: { cost: 0.04 } }));
    const result = await generateWithOpenRouter("test", "key", input());
    expect(result.success).toBe(true);
    expect(result.outputs?.[0].data).toBe("data:image/png;base64,aW1hZ2U=");
    expect(result.generation?.cost).toEqual({ amount: 0.04, currency: "USD", estimated: false });
  });

  it("downloads a URL-only answer so the output survives the signed link", async () => {
    const image = Buffer.from("png-bytes");
    mockFetch
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ url: "https://cdn.example/image.png", media_type: "image/png" }] })),
      )
      .mockResolvedValueOnce(
        new Response(image, { headers: { "content-type": "image/png" } }),
      );

    const result = await generateWithOpenRouter("test", "key", input());
    expect(result.outputs?.[0].data).toBe(`data:image/png;base64,${image.toString("base64")}`);
  });

  it("rejects a missing prompt or too many references without an upstream request", async () => {
    const missing = await generateWithOpenRouter("test", "key", input({ prompt: "  " }));
    expect(missing).toMatchObject({ success: false, statusCode: 400 });
    const many = await generateWithOpenRouter("test", "key", input({
      images: Array.from({ length: 17 }, (_, index) => `data:image/png;base64,${Buffer.from(`image-${index}`).toString("base64")}`),
    }));
    expect(many).toMatchObject({ success: false, statusCode: 400 });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("surfaces the provider's error message", async () => {
    mockFetch.mockResolvedValue(
      new Response(JSON.stringify({ error: { code: 402, message: "Insufficient credits." } }), { status: 402 }),
    );
    const result = await generateWithOpenRouter("test", "key", input());
    expect(result).toMatchObject({
      success: false,
      statusCode: 402,
      errorCode: "402",
      error: "Nano Banana Pro: Insufficient credits.",
    });
  });
});
