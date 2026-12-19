/** Host-agnostic inbound adapter; not yet a registered host/MCP plugin. */
import { scopeCapabilities } from "@gena-studio/application";
import type { StudioServices } from "@gena-studio/application";

export const createWriterPlugin = (services: StudioServices) => Object.freeze({
  id: "writer" as const,
  ...scopeCapabilities(services, ["TEXT_GENERATION"])
});
