/** P0-A strict, pure stage boundary. No I/O, providers, shell or persistence. */
export const PLUGINS = ["gena-writer", "gena-assets", "gena-editor"] as const;
export type PluginId = typeof PLUGINS[number];
export const STAGE_IDS = [
  "project.init", "project.status", "writer.plot", "writer.bible", "writer.script",
  "assets.master", "assets.storyboard", "assets.image", "assets.video", "assets.voice",
  "editor.edit", "editor.export", "project.resume"
] as const;
export type StageId = typeof STAGE_IDS[number];
export const FIXTURE_PROJECT = "synthetic-story";
export type StageErrorCode = "INVALID_SCHEMA" | "UNKNOWN_STAGE" | "WRONG_PLUGIN"
  | "STAGE_NOT_IMPLEMENTED" | "UNSUPPORTED_HOST" | "UNSUPPORTED_CAPABILITY" | "ARTIFACT_MISSING";
const MESSAGES: Record<StageErrorCode, string> = {
  INVALID_SCHEMA: "คำสั่งไม่ตรงกับรูปแบบทดลอง",
  UNKNOWN_STAGE: "ไม่พบขั้นตอนนี้ใน GenA Studio",
  WRONG_PLUGIN: "ขั้นตอนนี้ไม่ได้อยู่ในปลั๊กอินที่เรียก",
  STAGE_NOT_IMPLEMENTED: "ขั้นตอนนี้ยังไม่เปิดใช้งานใน P0-A",
  UNSUPPORTED_HOST: "Host หรือ runtime ยังไม่รองรับการเรียกจริง",
  UNSUPPORTED_CAPABILITY: "P0-A รองรับเฉพาะข้อมูลจำลอง",
  ARTIFACT_MISSING: "แพ็กเกจไม่ครบหรือไม่ผ่านการตรวจสอบ"
};
export function stageError(code: StageErrorCode) {
  return { contractVersion: 1, status: "ERROR", fixture: true,
    error: { code, message: MESSAGES[code], retryable: false } } as const;
}
export function exactRecord(value: unknown, keys: readonly string[]): Record<string, unknown> | undefined {
  if (value === null || typeof value !== "object" || Array.isArray(value)
      || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) return undefined;
  const d = Object.getOwnPropertyDescriptors(value);
  const own = Reflect.ownKeys(d);
  if (own.length !== keys.length || own.some(k => typeof k !== "string" || !keys.includes(k))
      || keys.some(k => !Object.hasOwn(d, k) || !Object.hasOwn(d[k]!, "value") || !d[k]!.enumerable)) return undefined;
  const out: Record<string, unknown> = Object.create(null);
  for (const key of keys) out[key] = d[key]!.value;
  return out;
}
export interface StageEntry {
  readonly id: StageId; readonly canonicalSkill: string; readonly owners: readonly PluginId[];
  readonly minimumMilestone: "P0-A" | "P1" | "P2" | "P3";
  readonly operation: "read" | "preview" | "draft" | "prepare" | "execute";
  readonly prerequisites: readonly StageId[]; readonly schemaVersion: 1; readonly fixtureEnabled: boolean;
  readonly aliases: Readonly<Partial<Record<PluginId, {
    readonly skill: string; readonly openai: string; readonly claude: string; readonly gemini: string
  }>>>;
}
export type StageRegistry = { readonly registryVersion: 1; readonly stages: readonly StageEntry[] };
const pluginId = (x: unknown): x is PluginId => PLUGINS.some(p => p === x);
const stageId = (x: unknown): x is StageId => STAGE_IDS.some(s => s === x);
const shared = (id: StageId) => id === "project.status" || id === "project.resume";
const fixtureEnabled = (id: StageId) => shared(id) || id === "project.init";
/** Registry is alias source. Independently assert immutable P0 safety and ownership limits. */
export function validateRegistry(input: unknown): StageRegistry {
  const fail = (): never => { throw new Error("Invalid stage registry."); };
  const r = exactRecord(input, ["registryVersion", "stages"]);
  if (!r || r.registryVersion !== 1 || !Array.isArray(r.stages) || r.stages.length !== 13) return fail();
  const seen = new Set<StageId>(), global = new Set<string>();
  const out: StageEntry[] = [];
  for (const raw of r.stages as unknown[]) {
    const e = exactRecord(raw, ["id","canonicalSkill","owners","minimumMilestone","operation","prerequisites","schemaVersion","fixtureEnabled","aliases"]);
    if (!e || !stageId(e.id) || seen.has(e.id) || e.schemaVersion !== 1) return fail();
    const id = e.id, suffix = id.split(".")[1]!;
    const expectedOwners = shared(id) ? [...PLUGINS] : [id.startsWith("project.") ? "gena-writer" : "gena-" + id.split(".")[0]];
    const milestone = fixtureEnabled(id) ? "P0-A" : id.startsWith("writer.") ? "P1" : id.startsWith("assets.") ? "P2" : "P3";
    if (e.minimumMilestone !== milestone || e.fixtureEnabled !== fixtureEnabled(id)
        || e.canonicalSkill !== "gena-" + suffix
        || !Array.isArray(e.owners) || e.owners.length !== expectedOwners.length
        || e.owners.some((p,i) => p !== expectedOwners[i])
        || !["read","preview","draft","prepare","execute"].some(k=>k===e.operation)
        || (shared(id) && e.operation!=="read") || (id==="project.init" && e.operation!=="preview")
        || !Array.isArray(e.prerequisites) || e.prerequisites.some(p=>!stageId(p)||p===id)
        || new Set(e.prerequisites).size !== e.prerequisites.length
        || (fixtureEnabled(id) && e.prerequisites.length!==0)) return fail();
    const owners = e.owners as PluginId[];
    const a = exactRecord(e.aliases, owners);
    if (!a) return fail();
    const aliases: Partial<Record<PluginId,{skill:string;openai:string;claude:string;gemini:string}>> = {};
    for(const p of owners) {
      const v=exactRecord(a[p],["skill","openai","claude","gemini"]);
      const folder=shared(id)?p+"-"+suffix:"gena-"+suffix;
      if (!v || v.skill!==folder || v.openai!==folder || v.claude!=="/"+p+":"+folder
          || v.gemini!=="/"+p+":"+suffix) return fail();
      for (const k of ["openai","claude","gemini"] as const) {
        const key=k+":"+String(v[k]); if(global.has(key)) return fail(); global.add(key);
      }
      aliases[p]=Object.freeze({skill:folder,openai:folder,claude:"/"+p+":"+folder,gemini:"/"+p+":"+suffix});
    }
    seen.add(id);
    out.push(Object.freeze({id,canonicalSkill:"gena-"+suffix,owners:Object.freeze([...owners]),
      minimumMilestone:milestone,operation:e.operation as StageEntry["operation"],
      prerequisites:Object.freeze([...(e.prerequisites as StageId[])]),schemaVersion:1,
      fixtureEnabled:fixtureEnabled(id),aliases:Object.freeze(aliases)}));
  }
  const byId = new Map(out.map(s=>[s.id,s]));
  const visiting = new Set<StageId>(), visited = new Set<StageId>();
  function visit(id:StageId) {
    if(visiting.has(id)) return fail(); if(visited.has(id)) return;
    visiting.add(id); for(const p of byId.get(id)!.prerequisites) visit(p);
    visiting.delete(id); visited.add(id);
  }
  for(const id of STAGE_IDS) visit(id);
  return Object.freeze({registryVersion:1,stages:Object.freeze(out)});
}
export interface FixtureProfile {
  readonly id: "synthetic-story"; readonly episodeCount: 3; readonly scenesPerEpisode: 40;
  readonly maxEpisodeSeconds: 240; readonly aspectRatio: "9:16";
}
export interface FixtureReadPort { readProfile(): FixtureProfile; }
export function dispatchStage(input: unknown, installedPlugin: PluginId, registry: StageRegistry, port: FixtureReadPort) {
  const r = exactRecord(input, ["contractVersion","stageId","pluginId","projectId","mode"]);
  if (!r || r.contractVersion !== 1 || !pluginId(r.pluginId) || typeof r.stageId!=="string"
      || typeof r.projectId!=="string" || typeof r.mode!=="string") return stageError("INVALID_SCHEMA");
  if (!stageId(r.stageId)) return stageError("UNKNOWN_STAGE");
  if (!pluginId(installedPlugin) || r.pluginId!==installedPlugin) return stageError("WRONG_PLUGIN");
  if (r.projectId!==FIXTURE_PROJECT || r.mode!=="fixture") return stageError("UNSUPPORTED_CAPABILITY");
  const stage=registry.stages.find(s=>s.id===r.stageId);
  if (!stage) return stageError("UNKNOWN_STAGE");
  if (!stage.owners.includes(installedPlugin)) return stageError("WRONG_PLUGIN");
  if (!fixtureEnabled(stage.id) || !stage.fixtureEnabled) return stageError("STAGE_NOT_IMPLEMENTED");
  const profile=port.readProfile();
  if (!exactRecord(profile,["id","episodeCount","scenesPerEpisode","maxEpisodeSeconds","aspectRatio"]) ||
      profile.id!==FIXTURE_PROJECT || profile.episodeCount!==3 || profile.scenesPerEpisode!==40 ||
      profile.maxEpisodeSeconds!==240 || profile.aspectRatio!=="9:16") return stageError("ARTIFACT_MISSING");
  const result = { profile: {id:FIXTURE_PROJECT,episodeCount:3,scenesPerEpisode:40,maxEpisodeSeconds:240,aspectRatio:"9:16"},
    profileState:"DRAFT", nextStage:"writer.plot", persisted:false, executedNextStage:false, productionActions:0 };
  return {contractVersion:1,stageId:stage.id,projectId:FIXTURE_PROJECT,status:"FIXTURE_OK",
    fixture:true,result:{...result,previewOnly:stage.id==="project.init",diagnosticOnly:stage.id==="project.resume"},
    nextAction:"STAGE_NOT_IMPLEMENTED"} as const;
}
