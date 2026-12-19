/** Host-agnostic inbound adapter; not yet a registered host/MCP plugin. */
import { scopeCapabilities } from "@short-media-studio/application";
import type { StudioServices } from "@short-media-studio/application";

export const createAssetsPlugin = (services: StudioServices) => Object.freeze({
  id: "assets" as const,
  ...scopeCapabilities(services, ["IMAGE_GENERATION", "VIDEO_GENERATION", "NARRATION"])
});
