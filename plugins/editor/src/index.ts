/** Host-agnostic inbound adapter; not yet a registered host/MCP plugin. */
import { scopeCapabilities } from "@short-media-studio/application";
import type { StudioServices } from "@short-media-studio/application";

export const createEditorPlugin = (services: StudioServices) => Object.freeze({
  id: "editor" as const,
  ...scopeCapabilities(services, ["MEDIA_EDIT", "CAPCUT_HANDOFF"])
});
