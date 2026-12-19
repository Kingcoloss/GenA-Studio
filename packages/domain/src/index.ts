/**
 * Enterprise rules only. No provider SDK, persistence, host, runtime I/O or UI.
 * Bounds are preliminary P0 safety constraints, not creative policy.
 */
export const CAPABILITIES = [
  "TEXT_GENERATION", "IMAGE_GENERATION", "VIDEO_GENERATION",
  "NARRATION", "MEDIA_EDIT", "CAPCUT_HANDOFF"
] as const;
export type Capability = typeof CAPABILITIES[number];

export const ROUTE_KINDS = [
  "HOST_NATIVE", "MCP", "PLAYWRIGHT", "LOCAL_TOOL", "MANUAL_IMPORT"
] as const;
export type RouteKind = typeof ROUTE_KINDS[number];

export type DomainErrorCode = "INVALID_PROJECT" | "INVALID_ROUTE";

export class DomainError extends Error {
  readonly code: DomainErrorCode;
  constructor(code: DomainErrorCode, message: string) {
    super(message);
    this.name = "DomainError";
    this.code = code;
  }
}

export interface ProjectProfile {
  readonly id: string;
  readonly episodeCount: number;
  readonly scenesPerEpisode: number;
  readonly maxEpisodeSeconds: number;
  readonly aspectRatio: "9:16";
}

export interface RouteRequest {
  readonly capability: Capability;
  readonly kind: RouteKind;
  readonly providerId: string;
}

/** Only exact, own JSON data properties; reject prototype, getters, arrays, extras. */
function record(value: unknown, keys: readonly string[], code: DomainErrorCode): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)
    || (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)) {
    throw new DomainError(code, "Invalid object.");
  }
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const own = Reflect.ownKeys(descriptors);
  if (own.length !== keys.length || own.some(k => typeof k !== "string" || !keys.includes(k))
    || keys.some(k => !Object.hasOwn(descriptors, k) || !Object.hasOwn(descriptors[k]!, "value")
      || !descriptors[k]!.enumerable)) {
    throw new DomainError(code, "Invalid object fields.");
  }
  const result: Record<string, unknown> = Object.create(null);
  for (const key of keys) result[key] = descriptors[key]!.value;
  return result;
}

function identifier(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,63}$/.test(value);
}

function boundedInteger(value: unknown, minimum: number, maximum: number): value is number {
  return typeof value === "number" && Number.isSafeInteger(value)
    && value >= minimum && value <= maximum;
}

export function parseProjectId(value: unknown): string {
  if (!identifier(value)) throw new DomainError("INVALID_PROJECT", "Invalid project ID.");
  return value;
}

export function createProjectProfile(input: unknown): ProjectProfile {
  const v = record(input, ["id", "episodeCount", "scenesPerEpisode", "maxEpisodeSeconds", "aspectRatio"], "INVALID_PROJECT");
  const id = parseProjectId(v.id);
  if (!boundedInteger(v.episodeCount, 1, 100)
    || !boundedInteger(v.scenesPerEpisode, 1, 1000)
    || !boundedInteger(v.maxEpisodeSeconds, 1, 3600)
    || v.aspectRatio !== "9:16") {
    throw new DomainError("INVALID_PROJECT", "Invalid portrait project profile.");
  }
  return Object.freeze({
    id, episodeCount: v.episodeCount, scenesPerEpisode: v.scenesPerEpisode,
    maxEpisodeSeconds: v.maxEpisodeSeconds, aspectRatio: v.aspectRatio
  });
}

export function parseRouteRequest(input: unknown): RouteRequest {
  const v = record(input, ["capability", "kind", "providerId"], "INVALID_ROUTE");
  const capability = CAPABILITIES.find(c => c === v.capability);
  const kind = ROUTE_KINDS.find(k => k === v.kind);
  if (capability === undefined || kind === undefined || !identifier(v.providerId)) {
    throw new DomainError("INVALID_ROUTE", "Invalid provider route request.");
  }
  return Object.freeze({ capability, kind, providerId: v.providerId });
}
