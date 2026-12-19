/** Host-agnostic inbound adapter; not yet a registered host/MCP plugin. */
import { scopeCapabilities } from "@gena-studio/application";
import type { StudioServices } from "@gena-studio/application";

export const createAssetsPlugin = (services: StudioServices) => Object.freeze({
  id: "assets" as const,
  ...scopeCapabilities(services, ["IMAGE_GENERATION", "VIDEO_GENERATION", "NARRATION"])
});
