import { ApiError, apiFetch } from "./api";
import type { PublicProduct } from "./catalog";

export type AiRecommendation = {
  product: PublicProduct;
  reason: string;
  /** Integer 0-100 when the model supplied one, otherwise null. */
  matchScore: number | null;
};

export type AiRecommendResponse = {
  query: string;
  summary: string | null;
  recommendations: AiRecommendation[];
  /** Number of approved products the server allowed the model to rank. */
  shortlistSize: number;
};

/** Client-side cutoff; the server also times out its own provider call. */
export const AI_CLIENT_TIMEOUT_MS = 20_000;

/**
 * Ask the Express AI Finder for ranked approved products. The LLM key stays
 * on the server; this call is public and rate limited by the API.
 */
export async function getAiRecommendations(
  query: string,
): Promise<AiRecommendResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_CLIENT_TIMEOUT_MS);

  try {
    const response = await apiFetch<AiRecommendResponse>("/api/ai/recommend", {
      method: "POST",
      body: { query },
      auth: false,
      signal: controller.signal,
    });
    return response.data;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new ApiError(
        504,
        "The AI Finder took too long to answer. Please try again in a moment.",
      );
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
