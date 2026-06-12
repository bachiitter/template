export const database = new sst.cloudflare.D1("Database", {
  transform: {
    database: {
      primaryLocationHint: "wnam",
      readReplication: {
        mode: "auto",
      },
    },
  },
});

export const DATABASE_ID = new sst.Linkable("DATABASE_ID", {
  properties: { value: database.databaseId.apply((id) => id!) },
});
