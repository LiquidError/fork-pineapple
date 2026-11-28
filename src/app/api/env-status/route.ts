import { NextResponse } from "next/server";

export interface EnvStatusResponse {
  gemini: boolean;
  openai: boolean;
  anthropic: boolean;
  replicate: boolean;
  fal: boolean;
  kie: boolean;
  wavespeed: boolean;
  comfy: boolean;
  openrouter: boolean;
}

/**
 * A key is configured only when it has a real value: the shipped examples use
 * `your_..._here` placeholders, and copying `.env.example` must not make every
 * provider look connected (onboarding hides the input for a "configured" one).
 */
function isConfigured(value: string | undefined): boolean {
  const trimmed = value?.trim();
  return !!trimmed && !/^your_.*(?:here|key)$/i.test(trimmed);
}

export async function GET() {
  // Check which API keys are configured via environment variables
  const status: EnvStatusResponse = {
    gemini: isConfigured(process.env.GEMINI_API_KEY),
    openai: isConfigured(process.env.OPENAI_API_KEY),
    anthropic: isConfigured(process.env.ANTHROPIC_API_KEY),
    replicate: isConfigured(process.env.REPLICATE_API_KEY),
    fal: isConfigured(process.env.FAL_API_KEY),
    kie: isConfigured(process.env.KIE_API_KEY),
    wavespeed: isConfigured(process.env.WAVESPEED_API_KEY),
    // Comfy Router takes the Comfy Cloud key as well.
    comfy: isConfigured(process.env.COMFY_API_KEY) || isConfigured(process.env.COMFY_CLOUD_API_KEY),
    openrouter: isConfigured(process.env.OPENROUTER_API_KEY),
  };

  return NextResponse.json(status);
}
