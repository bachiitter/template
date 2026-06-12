export const versionMetadata = new sst.Linkable("VersionMetadata", {
  properties: {},
  include: [
    sst.cloudflare.binding({
      type: "versionMetadataBindings",
      properties: {},
    }),
  ],
});
