import type {
  AiCapability,
  ImageGenerationInput,
  ImageGenerationOutput,
  TextGenerationInput,
  TextGenerationOutput,
} from "./types";

/**
 * Provider adapter contracts.
 *
 * These interfaces are server-side only. Implementations must not be imported
 * into Client Components or exposed directly through browser-facing endpoints.
 *
 * The two boolean properties are descriptive declarations, NOT proof of
 * commercial permission or zero-cost billing. The gateway must consult a
 * separately reviewed provider-approval record and enforce the global $0
 * budget gate before making any external request.
 */
export interface TextGeneratorAdapter {
  readonly providerName: string;
  readonly supportsCommercialUse: boolean;
  readonly isFreeTierOnly: boolean;

  generateText(input: TextGenerationInput): Promise<TextGenerationOutput>;
}

export interface ImageGeneratorAdapter {
  readonly providerName: string;
  readonly supportsCommercialUse: boolean;
  readonly isFreeTierOnly: boolean;

  generateImage(input: ImageGenerationInput): Promise<ImageGenerationOutput>;
}

/**
 * Application-facing gateway.
 *
 * UI and feature modules should depend on this interface rather than concrete
 * provider adapters. Implementations must authorize the caller, verify
 * resource ownership, apply rate limits and atomic quotas, check the global
 * zero-cost kill switch and provider approval, and fail closed before
 * contacting a provider whenever any check is unavailable or uncertain.
 */
export interface AiGateway {
  generateHooksAndCopy(
    input: TextGenerationInput,
  ): Promise<TextGenerationOutput>;

  generateAdImage(
    input: ImageGenerationInput,
  ): Promise<ImageGenerationOutput>;

  /**
   * Reports capabilities that are currently safe and enabled for use,
   * not merely capabilities advertised by an adapter.
   */
  getAvailableCapabilities(): Promise<Record<AiCapability, boolean>>;
}
