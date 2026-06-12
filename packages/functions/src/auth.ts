import { Resource } from "sst";
import { issuer } from "@kagii/openauth";
import { GoogleProvider } from "@kagii/openauth/provider/google";
import { authSubjects as subjects } from "@template/core/subjects";
import {
  AccountTable,
  UserTable,
  WorkspaceMemberTable,
  WorkspaceTable,
} from "@template/core/db/schema";
import { and, eq, isNull } from "@template/core/db/utils";
import { client } from "@template/core/db/client";
import { newId } from "@template/core/utils/id";
import { CodeProvider } from "@kagii/openauth/provider/code";
import { waitUntil } from "cloudflare:workers";
import { CloudflareStorage } from "@kagii/openauth/storage/cloudflare";

export default {
  async fetch(req: Request) {
    const db = client(Resource.Database);

    return issuer({
      ttl: {
        access: 60 * 60 * 24, // 24 Hours
        refresh: 60 * 60 * 24 * 365, // 1 Year
      },
      providers: {
        google: GoogleProvider({
          clientID: Resource.GOOGLE_CLIENT_ID.value,
          clientSecret: Resource.GOOGLE_CLIENT_SECRET.value,
          scopes: ["openid", "email", "profile"],
          pkce: true,
          query: {
            prompt: "consent",
          },
        }),
        email: CodeProvider({
          async request(_req, _state, _form, error) {
            if (error) {
              throw error;
            }
            return new Response(null, {
              status: 204,
            });
          },
          sendCode: async (_claims, code) => {
            if (!Resource.App.stage.includes("prod")) {
              console.log("Verfication Code: ", code);
            }
          },
          length: 6,
        }),
      },
      storage: CloudflareStorage({
        namespace: Resource.SessionKv,
      }),
      subjects,
      success: async (ctx, response) => {
        let providerAccountId: string | undefined;
        let email: string | undefined;
        let userId: string;

        const now = new Date();

        if (response.provider === "google") {
          if (!response.tokenset.id?.email_verified)
            throw new Error("Google email not verified");
          providerAccountId = response.tokenset.id?.sub as string;
          email = response.tokenset.id?.email as string;
        } else if (response.provider === "email") {
          email = response.claims.email?.toLowerCase();
          providerAccountId = email;
        } else throw new Error("Unsupported provider");
        if (!email) throw new Error("No email found");
        if (!providerAccountId) throw new Error("No subject found");

        const [existingAccount] = await db
          .select({
            userId: AccountTable.userId,
          })
          .from(AccountTable)
          .where(
            and(
              eq(AccountTable.provider, response.provider),
              eq(AccountTable.providerAccountId, providerAccountId),
            ),
          );

        if (existingAccount) {
          userId = existingAccount.userId;
        } else {
          const [existingUser] = await db
            .select({
              id: UserTable.id,
            })
            .from(UserTable)
            .where(eq(UserTable.email, email));

          if (existingUser) {
            userId = existingUser.id;

            await db.insert(AccountTable).values({
              userId,
              provider: response.provider,
              providerAccountId,
            });
          } else {
            userId = newId("user");

            await db.batch([
              db.insert(UserTable).values({
                id: userId,
                name: email.split("@")[0],
                email,
                emailVerifiedAt: now,
              }),
              db.insert(AccountTable).values({
                userId,
                provider: response.provider,
                providerAccountId,
              }),
            ]);
          }
        }

        const workspaces = await db
          .select({
            id: WorkspaceTable.id,
          })
          .from(WorkspaceTable)
          .innerJoin(
            WorkspaceMemberTable,
            eq(WorkspaceMemberTable.workspaceId, WorkspaceTable.id),
          )
          .where(
            and(
              eq(WorkspaceMemberTable.userId, userId),
              isNull(WorkspaceTable.deletedAt),
              isNull(WorkspaceMemberTable.deletedAt),
            ),
          );

        if (workspaces.length === 0) {
          const workspaceId = newId("workspace");

          await db.batch([
            db.insert(WorkspaceTable).values({
              id: workspaceId,
              name: "Default",
              slug: email.split("@")[0]!,
            }),
            db.insert(WorkspaceMemberTable).values({
              userId,
              workspaceId,
              role: "admin",
            }),
          ]);
        }

        waitUntil(
          db.update(UserTable).set({
            lastLoginAt: now,
          }),
        );

        return ctx.subject("user", {
          id: userId,
        });
      },
    }).fetch(req);
  },
};
