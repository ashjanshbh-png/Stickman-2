/**
 * Shared, provider-neutral contracts for Fikraty AI generation.
 *
 * These types describe the server-side application boundary only.
 * Never expose provider credentials or raw provider errors to the browser.
 */

export type AiCapability = "hooks" | "headlines" | "ad_copy" | "image";
export type TextAiCapability = Exclude<AiCapability, "image">;

export type AiErrorCode =
  | "QUOTA_EXCEEDED"
  | "RATE_LIMITED"
  | "PROVIDER_UNAVAILABLE"
  | "TIMEOUT"
  | "INVALID_INPUT"
  | "CONTENT_REJECTED"
  | "UNCONFIGURED_PROVIDER";

export class AiEngineError extends Error {
  public readonly code: AiErrorCode;
  public readonly retryable: boolean;
  public readonly provider?: string;

  constructor(
    code: AiErrorCode,
    message: string,
    options?: { retryable?: boolean; provider?: string; cause?: unknown },
  ) {
    super(message, { cause: options?.cause });
    this.name = "AiEngineError";
    this.code = code;
    this.retryable = options?.retryable ?? false;
    this.provider = options?.provider;
  }
}

/**
 * Server-side request for text generation.
 * userId/projectId are authorization and audit context; do not forward them
 * to an external provider unless a formally reviewed integration requires it.
 */
export interface TextGenerationInput {
  userId: string;
  projectId?: string;
  capability: TextAiCapability;
  prompt: string;
  /** Supported product languages today are Arabic and English. */
  language?: "ar" | "en";
  /** Requested number of suggestions; validate and cap this server-side. */
  count?: number;
  tone?: string;
}

export interface TextGenerationOutput {
  items: string[];
  /** Stable internal provider identifier; never include credentials or secrets. */
  provider: string;
  model: string;
  latencyMs: number;
  /**
   * Internal quota units, not a monetary amount or a provider billing estimate.
   * The orchestrator must define and validate the unit policy.
   */
  estimatedUnits: number;
}

export interface ImageGenerationInput {
  userId: string;
  projectId?: string;
  prompt: string;
  aspectRatio?: "1:1" | "4:5" | "9:16" | "16:9";
  style?: string;
  /**
   * Mandatory intent marker. This is NOT a cost-control mechanism:
   * the server must independently verify provider approval, billing state,
   * global budget, and quota before any network request.
   */
  freeTierOnly: true;
}

export interface ImageGenerationOutput {
  /**
   * Raw image bytes held server-side before validation and private storage.
   * Enforce strict byte/pixel limits and validate magic bytes before accepting.
   */
  buffer: Uint8Array;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  /** Stable internal provider identifier; never include credentials or secrets. */
  provider: string;
  model: string;
  latencyMs: number;
  /** Internal quota units only; not a monetary amount. */
  estimatedUnits: number;
}

/**
 * Provider-neutral adapter interfaces.
 * Implementations must live in server-only modules and must not be imported
 * by client components. The orchestrator enforces all safety and budget gates.
 */
export interface TextGeneratorAdapter {
  readonly providerId: string;
  generate(input: TextGenerationInput): Promise<TextGenerationOutput>;
}

export interface ImageGeneratorAdapter {
  readonly providerId: string;
  generate(input: ImageGenerationInput): Promise<ImageGenerationOutput>;
}
