/** P0 fixture adapters only; no real account, persistent storage or SDK. */
import { createProjectProfile, parseRouteRequest } from "@short-media-studio/domain";
import type { ProjectProfile, RouteRequest } from "@short-media-studio/domain";
import type {
  ProjectRepository, ProviderCapabilityPort
} from "@short-media-studio/application";

export class InMemoryProjectRepository implements ProjectRepository {
  readonly #projects = new Map<string, ProjectProfile>();

  async findById(id: string): Promise<ProjectProfile | undefined> {
    return this.#projects.get(id);
  }

  async insert(project: ProjectProfile): Promise<boolean> {
    const validated = createProjectProfile(project);
    if (this.#projects.has(validated.id)) return false;
    this.#projects.set(validated.id, validated);
    return true;
  }
}

/** Static, injected fixture capabilities; all unlisted combinations are denied. */
export class FixtureCapabilityRegistry implements ProviderCapabilityPort {
  readonly #routes: readonly RouteRequest[];

  constructor(routes: readonly RouteRequest[]) {
    this.#routes = Object.freeze(routes.map(parseRouteRequest));
  }

  async supports(route: RouteRequest): Promise<boolean> {
    return this.#routes.some(r => r.capability === route.capability
      && r.kind === route.kind && r.providerId === route.providerId);
  }
}
