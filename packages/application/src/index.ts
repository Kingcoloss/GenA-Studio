/** Use cases and outbound ports; infrastructure implements these ports. */
import {
  createProjectProfile, parseProjectId, parseRouteRequest
} from "@short-media-studio/domain";
import type { Capability, ProjectProfile, RouteRequest } from "@short-media-studio/domain";

export interface ProjectRepository {
  findById(id: string): Promise<ProjectProfile | undefined>;
  /** Atomic create: false means existing ID; never overwrite. */
  insert(project: ProjectProfile): Promise<boolean>;
}

export interface ProviderCapabilityPort {
  /** Read-only capability lookup, not a generation or billing action. */
  supports(route: RouteRequest): Promise<boolean>;
}

export type ApplicationErrorCode =
  "PROJECT_EXISTS" | "PROJECT_NOT_FOUND" | "UNSUPPORTED_CAPABILITY";

export class ApplicationError extends Error {
  readonly code: ApplicationErrorCode;
  constructor(code: ApplicationErrorCode, message: string) {
    super(message);
    this.name = "ApplicationError";
    this.code = code;
  }
}

export interface StudioServices {
  createProject(input: unknown): Promise<ProjectProfile>;
  inspectProject(id: unknown): Promise<ProjectProfile>;
  checkRoute(input: unknown): Promise<RouteRequest>;
}

export function createStudioServices(
  projects: ProjectRepository,
  providers: ProviderCapabilityPort
): StudioServices {
  return {
    async createProject(input) {
      const project = createProjectProfile(input);
      if (!await projects.insert(project)) {
        throw new ApplicationError("PROJECT_EXISTS", "Project ID already exists.");
      }
      return project;
    },
    async inspectProject(id) {
      const project = await projects.findById(parseProjectId(id));
      if (project === undefined) {
        throw new ApplicationError("PROJECT_NOT_FOUND", "Project is unavailable.");
      }
      return project;
    },
    async checkRoute(input) {
      const route = parseRouteRequest(input);
      if (!await providers.supports(route)) {
        throw new ApplicationError("UNSUPPORTED_CAPABILITY", "Requested route is not available.");
      }
      return route;
    }
  };
}

/** Scope an inbound adapter to its operation set before invoking any port. */
export function scopeCapabilities(
  services: StudioServices,
  capabilities: readonly Capability[]
) {
  return Object.freeze({
    inspectProject: (id: unknown) => services.inspectProject(id),
    async checkRoute(input: unknown): Promise<RouteRequest> {
      const route = parseRouteRequest(input);
      if (!capabilities.includes(route.capability)) {
        throw new ApplicationError("UNSUPPORTED_CAPABILITY", "Capability is outside this plugin.");
      }
      return services.checkRoute(route);
    }
  });
}
