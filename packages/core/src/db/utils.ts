import { sql } from "drizzle-orm/sql";
import { integer, text } from "drizzle-orm/sqlite-core";
export * from "drizzle-orm";

export const ulid = (name: string) => text(name, { length: 30 });

export const workspaceColumns = {
  get id() {
    return ulid("id").notNull();
  },
  get workspaceId() {
    return ulid("workspace_id").notNull();
  },
};

export const id = () => ulid("id").notNull();

export const timestamp = () => integer({ mode: "timestamp_ms" });

const nowMsSql = sql`(strftime('%s','now') * 1000 + strftime('%f','now') % 1000)`;

export const timestamps = {
  createdAt: timestamp().notNull().default(nowMsSql),
  updatedAt: timestamp()
    .notNull()
    .default(nowMsSql)
    .$onUpdate(() => new Date(Date.now())),
};
