/** Fixed synthetic read port; intentionally isolated from DB, host and providers. */
export const fixtureReadPort = Object.freeze({
  readProfile: () => Object.freeze({
    id: "synthetic-story", episodeCount: 3, scenesPerEpisode: 40,
    maxEpisodeSeconds: 240, aspectRatio: "9:16"
  } as const)
});
