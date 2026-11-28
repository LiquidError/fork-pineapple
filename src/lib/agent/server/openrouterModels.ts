/**
 * The text models the OpenRouter agent may run on, from OpenRouter's live
 * catalog. Server-only.
 *
 * The catalog has hundreds of tool-capable models, far too many for the
 * agent's model menu. The list keeps the `~provider/latest` aliases (which
 * OpenRouter keeps pointed at each provider's best current model), the
 * DeepSeek V4.1 Flash the fork is tuned for, and a few strong direct ids.
 * Everything sent to the menu is a real id from the catalog, so a model
 * OpenRouter retires disappears instead of failing a turn.
 */

import type { AgentModelOption } from "../types";

const OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models?output_modalities=text";
const OPENROUTER_KEY_URL = "https://openrouter.ai/api/v1/key";
const CATALOG_TTL_MS = 10 * 60_000;
const FETCH_TIMEOUT_MS = 15_000;

/** The fork's preferred agent model, when OpenRouter serves it. */
export const PREFERRED_OPENROUTER_MODEL = "deepseek/deepseek-v4.1-flash-1017";

/** Direct ids worth offering next to the `~latest` aliases. */
const ALSO_OFFER = [
  "deepseek/deepseek-v4.1-flash",
  "deepseek/deepseek-v4-pro",
  "anthropic/claude-sonnet-5.5",
  "anthropic/claude-opus-5.5",
  "openai/gpt-5.6",
  "google/gemini-3.1-pro",
] as const;

interface CatalogModel {
  id?: string;
  name?: string;
  description?: string | null;
  context_length?: number;
  supported_parameters?: string[];
}

interface CatalogResponse {
  data?: CatalogModel[];
}

interface CacheEntry {
  at: number;
  models: AgentModelOption[];
}

/** Names for a first run whose catalog request failed; ids are OpenRouter's own. */
const FALLBACK_MODELS: AgentModelOption[] = [
  { id: PREFERRED_OPENROUTER_MODEL, label: "DeepSeek V4.1 Flash 1017", isDefault: true },
  { id: "~anthropic/claude-sonnet-latest", label: "Claude Sonnet Latest" },
  { id: "~openai/gpt-astra-latest", label: "GPT Astra Latest" },
  { id: "~google/gemini-pro-latest", label: "Gemini Pro Latest" },
];

let cache: CacheEntry | null = null;

const globalCache = globalThis as typeof globalThis & {
  __forkPineappleOpenRouterModels?: CacheEntry | null;
};

function readCache(): CacheEntry | null {
  return (globalCache.__forkPineappleOpenRouterModels ??= cache ?? null);
}

function writeCache(entry: CacheEntry): void {
  cache = entry;
  globalCache.__forkPineappleOpenRouterModels = entry;
}

/** True when OpenRouter accepts the key. The public catalog does not check it. */
export async function checkOpenRouterKey(apiKey: string): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  try {
    const response = await fetch(OPENROUTER_KEY_URL, {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (response.ok) return { ok: true };
    let message = `OpenRouter rejected the key (HTTP ${response.status}).`;
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      if (body.error?.message) message = body.error.message;
    } catch {
      // Keep the status line.
    }
    return { ok: false, status: response.status, message };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      message: `Could not reach OpenRouter: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

function labelOf(model: CatalogModel): string {
  return (model.name || model.id || "OpenRouter model").replace(/^[^:]+:\s*/, "");
}

function optionOf(model: CatalogModel, isDefault: boolean): AgentModelOption {
  const context = typeof model.context_length === "number" ? `${Math.round(model.context_length / 1000)}k context` : undefined;
  return {
    id: model.id!,
    label: labelOf(model),
    ...(isDefault ? { isDefault: true } : {}),
    ...(context ? { description: context } : {}),
  };
}

/** The menu list from a catalog, in a stable order. */
export function pickAgentModels(catalog: readonly CatalogModel[]): AgentModelOption[] {
  const usable = catalog.filter(
    (model): model is CatalogModel & { id: string } =>
      typeof model.id === "string" && Array.isArray(model.supported_parameters) && model.supported_parameters.includes("tools"),
  );
  const byId = new Map(usable.map((model) => [model.id, model]));
  const chosen: CatalogModel[] = [];

  // The preferred model leads when it exists, exactly as the user names it.
  const preferred = byId.get(PREFERRED_OPENROUTER_MODEL);
  if (preferred) chosen.push(preferred);

  for (const model of usable) {
    if (model.id.startsWith("~")) chosen.push(model);
  }
  for (const id of ALSO_OFFER) {
    const model = byId.get(id);
    if (model) chosen.push(model);
  }

  const seen = new Set<string>();
  return chosen
    .filter((model) => {
      const id = model.id!;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, 24)
    .map((model, index) => optionOf(model, index === 0));
}

/**
 * The agent's model list, cached for ten minutes. `apiKey` is used only for
 * the request's own account context (guardrails and privacy settings); the
 * catalog itself is public.
 */
export async function fetchAgentModels(apiKey: string): Promise<{ models: AgentModelOption[]; fallback: boolean }> {
  const cached = readCache();
  if (cached && Date.now() - cached.at < CATALOG_TTL_MS) return { models: cached.models, fallback: false };

  try {
    const response = await fetch(OPENROUTER_MODELS_URL, {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`OpenRouter models API error: ${response.status}`);
    const body = (await response.json()) as CatalogResponse;
    const models = pickAgentModels(Array.isArray(body.data) ? body.data : []);
    if (models.length === 0) throw new Error("OpenRouter returned no tool-capable models");
    writeCache({ at: Date.now(), models });
    return { models, fallback: false };
  } catch {
    // Keep serving the last good list; a first failure gets a small built-in
    // list so the picker still names real models.
    if (cached) return { models: cached.models, fallback: true };
    return { models: FALLBACK_MODELS, fallback: true };
  }
}

/** Forget the cached list (tests). */
export function resetOpenRouterModelCache(): void {
  cache = null;
  globalCache.__forkPineappleOpenRouterModels = null;
}
