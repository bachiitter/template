import { waitUntil } from "cloudflare:workers";
import { Storage, type StorageAdapter, splitKey } from "../storage/adapter";
import { getDeviceInfo } from "../utils/user-agent";

export interface Session {
  id: string;
  userId: string;
  createdAt: string;
  expiresAt: number;
  device: string;
  location: string;
}

export interface SessionListItem {
  id: string;
  device: { browser?: string; os?: string; type?: string };
  location: string;
}

interface SessionManagerOptions {
  storage: StorageAdapter;
}

type UnauthenticatedSession = {
  isAuthenticated: false;
  data: null;
};

type AuthenticatedSession = {
  isAuthenticated: true;
  data: {
    userId: string;
  };
};

export type SessionResponse = UnauthenticatedSession | AuthenticatedSession;

export function SessionManager(opts: SessionManagerOptions) {
  const DEFAULT_SESSION_PREFIX = "session";
  const DEFAULT_USER_SESSION_PREFIX = "user_session";

  return {
    async createSession(input: {
      sessionId: string;
      expiresIn: number;
      userId: string;
      req: Request;
    }) {
      try {
        const userAgent = input.req.headers.get("user-agent") || "";
        const { type, os, browser } = getDeviceInfo(userAgent);
        // @ts-expect-error shut up!
        const { city, country } = input.req.cf;
        const location = city && country ? `${city}, ${country}` : "Unknown";

        const now = Math.floor(Date.now() / 1000);
        const expiresAt = now + input.expiresIn;
        const session: Session = {
          id: input.sessionId,
          userId: input.userId,
          expiresAt,
          createdAt: new Date().toISOString(),
          device: JSON.stringify({
            browser,
            os,
            type,
          }),
          location,
        };

        const sessionListView = {
          id: session.id,
          device: session.device,
          location: session.location,
        };

        await Promise.all([
          Storage.set(
            opts.storage,
            [DEFAULT_SESSION_PREFIX, session.id],
            session,
            expiresAt,
          ),
          Storage.set(
            opts.storage,
            [DEFAULT_USER_SESSION_PREFIX, session.userId, session.id],
            sessionListView,
            expiresAt,
          ),
        ]);

        return session;
      } catch (error) {
        throw new Error(
          "Failed to create user session. Please try signing in again.",
          { cause: error },
        );
      }
    },
    async getSession(sessionId: string): Promise<Session | null> {
      try {
        const session = await Storage.get<Session>(opts.storage, [
          DEFAULT_SESSION_PREFIX,
          sessionId,
        ]);
        if (!session) return null;

        return session;
      } catch (error: unknown) {
        throw new Error(
          "Failed to retrieve session. Your session may have expired.",
          { cause: error },
        );
      }
    },
    async validateSession(sessionId: string): Promise<Session | null> {
      try {
        if (!sessionId)
          throw new Error(
            "Unable to process session token. Please sign in again.",
          );

        const session = await this.getSession(sessionId);
        if (!session) return null;

        const now = Math.floor(Date.now() / 1000);
        if (session.expiresAt < now) {
          waitUntil(this.deleteSession(session.id, session.userId));
          return null;
        }

        return session;
      } catch (error) {
        throw new Error("Failed to validate session. Please sign in again.", {
          cause: error,
        });
      }
    },
    async listUserSession(userId: string) {
      try {
        const sessionResults: Array<SessionListItem> = [];

        for await (const [_, sessionData] of Storage.scan<SessionListItem>(
          opts.storage,
          [DEFAULT_USER_SESSION_PREFIX, userId],
        )) {
          sessionResults.push({
            ...sessionData,
            device: JSON.parse((sessionData.device as string) || "{}"), // Parse the device string
          });
        }

        return sessionResults;
      } catch (error) {
        throw new Error(
          "Failed to retrieve active sessions for this account.",
          { cause: error },
        );
      }
    },
    async deleteSession(sessionId: string, userId: string) {
      try {
        await Promise.all([
          Storage.remove(opts.storage, [DEFAULT_SESSION_PREFIX, sessionId]),
          Storage.remove(opts.storage, [
            DEFAULT_USER_SESSION_PREFIX,
            userId,
            sessionId,
          ]),
        ]);
      } catch (error) {
        throw new Error("Failed to revoke session. Please try again.", {
          cause: error,
        });
      }
    },
    async deleteUserSessions(userId: string) {
      try {
        const sessionKeysToDelete: string[][] = [];
        const userSessionKeysToDelete: string[][] = [];
        for await (const [key, _] of Storage.scan(opts.storage, [
          DEFAULT_USER_SESSION_PREFIX,
          userId,
        ])) {
          const sessionId = splitKey(key)[2]!;
          sessionKeysToDelete.push([DEFAULT_SESSION_PREFIX, sessionId]);
          userSessionKeysToDelete.push(splitKey(key));
        }

        await Promise.all([
          ...sessionKeysToDelete.map((key) =>
            Storage.remove(opts.storage, key),
          ),
          ...userSessionKeysToDelete.map((key) =>
            Storage.remove(opts.storage, key),
          ),
        ]);
      } catch (error) {
        throw new Error(
          "Failed to sign out from all devices. Some sessions may still be active.",
          { cause: error },
        );
      }
    },
  };
}
