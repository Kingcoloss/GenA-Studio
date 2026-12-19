/** P0 local, read-only contracts; not an MCP transport/server or external authority. */
import { CAPABILITIES, ROUTE_KINDS, parseProjectId, parseRouteRequest } from "@gena-studio/domain";
import type { Capability } from "@gena-studio/domain";
import { ApplicationError, scopeCapabilities } from "./index.ts";
import type { StudioServices } from "./index.ts";

export const CONTRACT_VERSION = "1.0.0";
const id = { type: "string", pattern: "^[a-z0-9][a-z0-9-]{0,63}$" } as const;
const route = { type: "object", additionalProperties: false,
  required: ["capability", "kind", "providerId"],
  properties: { capability: { enum: CAPABILITIES }, kind: { enum: ROUTE_KINDS }, providerId: id }
} as const;
const profile = { type: "object", additionalProperties: false,
  required: ["id", "episodeCount", "scenesPerEpisode", "maxEpisodeSeconds", "aspectRatio"],
  properties: { id, episodeCount: { type: "integer", minimum: 1, maximum: 100 },
    scenesPerEpisode: { type: "integer", minimum: 1, maximum: 1000 },
    maxEpisodeSeconds: { type: "integer", minimum: 1, maximum: 3600 },
    aspectRatio: { const: "9:16" } }
} as const;
const inspectInput = { type: "object", additionalProperties: false, required: ["id"],
  properties: { id } } as const;

export const READ_ONLY_TOOL_CONTRACTS = {
  version: CONTRACT_VERSION,
  schemaDialect: "https://json-schema.org/draft/2020-12/schema",
  tools: [
    { name: "inspect_project", inputSchema: inspectInput, outputSchema: profile,
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false } },
    { name: "check_route", inputSchema: route, outputSchema: route,
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false } },
  ],
} as const;

export const PLUGIN_CAPABILITIES = Object.freeze({
  writer: Object.freeze(["TEXT_GENERATION"] as const),
  assets: Object.freeze(["IMAGE_GENERATION", "VIDEO_GENERATION", "NARRATION"] as const),
  editor: Object.freeze(["MEDIA_EDIT", "CAPCUT_HANDOFF"] as const),
});
export type PluginId = keyof typeof PLUGIN_CAPABILITIES;

/** Contract validation denies extra fields and invokes only the declared read-only use cases.
 * A host must perform its own authentication before constructing this adapter.
 * No generation, browser launch, uploads, secrets, billing or editing operations exist here.
 */
export function createReadOnlyToolDispatcher(services: StudioServices, plugin: PluginId) {
  if (!Object.hasOwn(PLUGIN_CAPABILITIES, plugin)) throw new ApplicationError("UNSUPPORTED_CAPABILITY", "Unknown plugin.");
  const scope = scopeCapabilities(services, PLUGIN_CAPABILITIES[plugin] as readonly Capability[]);
  return Object.freeze({
    async call(name: unknown, input: unknown) {
      if (name === "check_route") return scope.checkRoute(parseRouteRequest(input));
      if (name === "inspect_project") {
        if (input === null || typeof input !== "object" ||
          (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null) ||
          Reflect.ownKeys(input).length !== 1) {
          throw new ApplicationError("INVALID_TOOL_INPUT", "Invalid tool input.");
        }
        const d = Object.getOwnPropertyDescriptor(input, "id");
        if (!d || !Object.hasOwn(d, "value") || !d.enumerable) {
          throw new ApplicationError("INVALID_TOOL_INPUT", "Invalid tool input.");
        }
        return scope.inspectProject(parseProjectId(d.value));
      }
      throw new ApplicationError("UNSUPPORTED_CAPABILITY", "Tool is unavailable.");
    }
  });
}
