/** Host-agnostic inbound adapter; not yet a registered host/MCP plugin. */
import { scopeCapabilities } from "@short-media-studio/application";
import type { StudioServices } from "@short-media-studio/application";

export const createWriterPlugin = (services: StudioServices) => Object.freeze({
  id: "writer" as const,
  ...scopeCapabilities(services, ["TEXT_GENERATION"])
});
