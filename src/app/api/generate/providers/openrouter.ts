/**
 * OpenRouter image generation, through its dedicated Images API.
 *
 * One endpoint (`POST /api/v1/images`) fronts every image model OpenRouter
 * routes to (GPT Image, Nano Banana, Seedream, FLUX, ...). Reference images
 * ride in `input_references`; the settings are the API's own names, which is
 * what the model schema offers. Images come back inline (`b64_json`), so a
 * node never depends on a signed URL that expires.
 */

import type { GenerationInput, GenerationOutput } from "@/lib/providers/types";
import { fetchWithRetry } from "@/lib/providers/retry";
import type { ImageGenerationMetadata } from "@/types/api";

const OPENROUTER_IMAGES_URL = "https://openrouter.ai/api/v1/images";
const OPENROUTER_TIMEOUT_MS = 240_000;
const MAX_REFERENCE_IMAGES = 16;
const MAX_DOWNLOAD_BYTES = 60 * 1024 * 1024;

/** Settings the Images API accepts and this app offers. */
const PARAMETER_KEYS = [
  "aspect_ratio",
  "resolution",
  "quality",
  "output_format",
  "background",
  "seed",
  "n",
] as const;

type OpenRouterImageResponse = {
  created?: number;
  data?: Array<{ b64_json?: string; url?: string; media_type?: string }>;
  usage?: { cost?: number };
  error?: { message?: string; code?: number | string };
};

function mediaTypeOf(response: OpenRouterImageResponse): string {
  return response.data?.[0]?.media_type || "image/png";
}

function settingsFrom(parameters: Record<string, unknown> | undefined): Record<string, unknown> {
  const settings: Record<string, unknown> = { response_format: "b64_json" };
  for (const key of PARAMETER_KEYS) {
    const value = parameters?.[key];
    if (value !== undefined && value !== null && value !== "") settings[key] = value;
  }
  return settings;
}

/** Every reference image, from the generic image inputs or the schema's own. */
function referenceImages(input: GenerationInput): string[] {
  const dynamic = input.dynamicInputs ?? {};
  const candidates = [
    ...(input.images ?? []),
    ...(Array.isArray(dynamic.image) ? dynamic.image : dynamic.image ? [dynamic.image] : []),
    ...(Array.isArray(dynamic.input_references)
      ? dynamic.input_references
      : dynamic.input_references
        ? [dynamic.input_references]
        : []),
  ];
  const seen = new Set<string>();
  return candidates.filter((image): image is string => {
    if (typeof image !== "string" || !image || seen.has(image)) return false;
    seen.add(image);
    return true;
  });
}

/**
 * A URL-only answer (storage fallback) becomes bytes here: the node stores its
 * output, and OpenRouter's signed links expire within a day.
 */
async function downloadAsDataUrl(url: string, mediaType: string, signal: AbortSignal): Promise<string | null> {
  const response = await fetch(url, { signal });
  if (!response.ok) return null;
  const declared = Number(response.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > MAX_DOWNLOAD_BYTES) return null;
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_DOWNLOAD_BYTES) return null;
  const type = response.headers.get("content-type")?.split(";")[0] || mediaType;
  return `data:${type};base64,${bytes.toString("base64")}`;
}

async function upstreamError(response: Response, modelName: string): Promise<GenerationOutput> {
  let detail = `HTTP ${response.status}`;
  let errorCode: string | undefined;
  try {
    const body = (await response.json()) as OpenRouterImageResponse;
    if (typeof body.error?.message === "string") detail = body.error.message;
    if (body.error?.code !== undefined) errorCode = String(body.error.code);
  } catch {
    // A gateway HTML page is not a useful node message.
  }
  if (response.status >= 500) detail = `OpenRouter is temporarily unavailable (${detail}). Please try again.`;
  else if (response.status === 429) detail = `Rate limit exceeded. ${detail}`;
  return {
    success: false,
    error: `${modelName}: ${detail}`,
    statusCode: response.status >= 500 ? 502 : response.status,
    errorCode,
    retryAfter: response.headers.get("retry-after") ?? undefined,
  };
}

export async function generateWithOpenRouter(
  requestId: string,
  apiKey: string,
  input: GenerationInput,
): Promise<GenerationOutput> {
  if (typeof input.prompt !== "string" || !input.prompt.trim()) {
    return { success: false, statusCode: 400, errorCode: "invalid_prompt", error: "OpenRouter requires a prompt." };
  }

  const references = referenceImages(input);
  if (references.length > MAX_REFERENCE_IMAGES) {
    return {
      success: false,
      statusCode: 400,
      errorCode: "invalid_images",
      error: `OpenRouter accepts at most ${MAX_REFERENCE_IMAGES} reference images per request.`,
    };
  }

  const settings = settingsFrom(input.parameters);
  const body = {
    model: input.model.id,
    prompt: input.prompt,
    ...settings,
    ...(references.length > 0
      ? { input_references: references.map((url) => ({ type: "image_url", image_url: { url } })) }
      : {}),
  };

  const timeout = AbortSignal.timeout(OPENROUTER_TIMEOUT_MS);
  const signal = input.signal ? AbortSignal.any([input.signal, timeout]) : timeout;

  try {
    signal.throwIfAborted();
    console.log(
      `[API:${requestId}] OpenRouter model=${input.model.id}, references=${references.length}, prompt=${input.prompt.length} chars`,
    );
    const response = await fetchWithRetry(
      OPENROUTER_IMAGES_URL,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(body),
        signal,
      },
      { label: "OpenRouter images" },
    );

    if (!response.ok) return await upstreamError(response, input.model.name);

    const data = (await response.json()) as OpenRouterImageResponse;
    const first = data.data?.[0];
    if (!first) {
      return { success: false, statusCode: 502, error: "OpenRouter returned no image." };
    }

    const mediaType = mediaTypeOf(data);
    const output = first.b64_json
      ? `data:${mediaType};base64,${first.b64_json}`
      : first.url
        ? await downloadAsDataUrl(first.url, mediaType, signal)
        : null;
    if (!output) {
      return { success: false, statusCode: 502, error: "OpenRouter returned no usable image data." };
    }

    const generation: ImageGenerationMetadata = {
      modelId: input.model.id,
      parameters: settings,
      ...(typeof data.usage?.cost === "number"
        ? { cost: { amount: data.usage.cost, currency: "USD" as const, estimated: false } }
        : {}),
    };

    return {
      success: true,
      outputs: [{ type: "image", data: output, ...(first.url ? { url: first.url } : {}) }],
      generation,
    };
  } catch (error) {
    if (input.signal?.aborted) {
      return { success: false, statusCode: 499, errorCode: "cancelled", error: "OpenRouter generation cancelled." };
    }
    if (timeout.aborted || (error as Error).name === "TimeoutError") {
      return { success: false, statusCode: 504, errorCode: "timeout", error: "OpenRouter generation timed out." };
    }
    return {
      success: false,
      statusCode: 502,
      errorCode: "upstream_error",
      error: "Could not complete the OpenRouter request. Please try again.",
    };
  }
}
