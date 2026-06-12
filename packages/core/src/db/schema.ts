import {
  index,
  primaryKey,
  text,
  uniqueIndex,
  snakeCase,
} from "drizzle-orm/sqlite-core";
import { timestamp, timestamps, ulid, workspaceColumns } from "./utils";

export const WorkspaceMemberRole = ["admin", "member"] as const;

export const UserTable = snakeCase.table(
  "user",
  {
    id: ulid("id").primaryKey(),
    ...timestamps,
    deletedAt: timestamp(),
    name: text(),
    image: text(),
    email: text({ length: 255 }).notNull(),
    emailVerifiedAt: timestamp(),
    lastLoginAt: timestamp(),
  },
  (t) => [uniqueIndex("user_email_unique").on(t.email)],
);

const AccountProvider = ["google", "email", "passkey"] as const;

export const AccountTable = snakeCase.table(
  "account",
  {
    userId: text().notNull(),
    provider: text({ enum: AccountProvider }).notNull(),
    providerAccountId: text().notNull(),
    ...timestamps,
  },
  (t) => [
    primaryKey({
      columns: [t.provider, t.providerAccountId],
    }),
    index("account_user").on(t.userId),
  ],
);

export const WorkspaceMemberTable = snakeCase.table(
  "workspace_member",
  {
    workspaceId: ulid("workspace_id").notNull(),
    userId: ulid("user_id").notNull(),
    ...timestamps,
    deletedAt: timestamp(),
    role: text({
      length: 32,
      enum: WorkspaceMemberRole,
    })
      .notNull()
      .default("member"),
  },
  (t) => [
    primaryKey({
      columns: [t.workspaceId, t.userId],
    }),
    index("workspace_member_user").on(t.userId),
    index("workspace_member_role").on(t.workspaceId, t.role),
  ],
);

export const WorkspaceTable = snakeCase.table(
  "workspace",
  {
    id: ulid("id").primaryKey(),
    ...timestamps,
    deletedAt: timestamp(),
    name: text().notNull(),
    slug: text().notNull(),
    stripeCustomerId: text().unique(),
    stripeSubscriptionId: text().unique(),
    stripeProductId: text(),
    planName: text({ length: 50 }),
    subscriptionStatus: text({ length: 20 }),
  },
  (t) => [uniqueIndex("slug").on(t.slug)],
);

export const ActivityLogsTable = snakeCase.table("activity_logs", {
  id: ulid("id").primaryKey(),
  workspaceId: ulid("workspace_id").notNull(),
  userId: ulid("user_id").notNull(),
  action: text().notNull(),
  timestamp: timestamp().notNull().default(new Date()),
  ipAddress: text({ length: 45 }),
});

export const InvitationsTable = snakeCase.table("invitations", {
  id: ulid("id").primaryKey(),
  teamId: ulid("workspace_id").notNull(),
  email: text({ length: 255 }).notNull(),
  role: text({ length: 50 }).notNull(),
  invitedBy: ulid("invited_by").notNull(),
  invitedAt: timestamp().notNull().default(new Date()),
  status: text("status", { length: 20 }).notNull().default("pending"),
});

export const KeyTable = snakeCase.table(
  "key",
  {
    ...workspaceColumns,
    ...timestamps,
    revokedAt: timestamp(),
    timeUsed: timestamp(),
    name: text("name", { length: 255 }).notNull(),
    key: text("key", { length: 255 }).notNull(),
    userId: ulid("user_id").notNull(),
  },
  (t) => [
    primaryKey({
      columns: [t.workspaceId, t.id],
    }),
    uniqueIndex("key_unique").on(t.key),
  ],
);
