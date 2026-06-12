import * as jose from "jose";
import * as z from "zod";
import { generatePKCE, generateRandomString } from "../utils";

const DEFAULT_SCOPES = ["openid", "email", "profile"];

const TokenEndpointResponseSchema = z.object({
  access_token: z.string(),
  expires_in: z.number().optional(),
  refresh_token: z.string().optional(),
  id_token: z.string(),
  token_type: z.literal("Bearer"),
  scope: z.string().optional(),
});

const GoogleProfileSchema = z.object({
  aud: z.string(),
  azp: z.string(),
  email: z.email(),
  email_verified: z.boolean(),
  exp: z.number(),
  family_name: z.string(),
  given_name: z.string(),
  hd: z.string().optional(),
  iat: z.number(),
  iss: z.literal("https://accounts.google.com"),
  jti: z.string().optional(),
  locale: z.string().optional(),
  name: z.string(),
  nbf: z.number().optional(),
  picture: z.url(),
  sub: z.string(),
});

const AUTHORIZATION_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_JWKS = jose.createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);

export function Google(options: {
  clientId: string;
  clientSecret: string;

  redirectUri: string;
}) {
  if (!options.clientId || typeof options.clientId !== "string") {
    throw new Error("Invalid client ID provided");
  }

  if (!options.clientSecret || typeof options.clientSecret !== "string") {
    throw new Error("Invalid client secret provided");
  }

  if (!options.redirectUri || typeof options.redirectUri !== "string") {
    throw new Error("Invalid redirect URI provided");
  }

  return {
    async getAuthorizationUrl({
      prompt = "consent",
      accessType = "online",
      scopes = DEFAULT_SCOPES,
    }: {
      prompt?: "consent" | "select_account" | "none";
      accessType?: "offline" | "online";
      scopes?: Array<string>;
    }) {
      const state = generateRandomString(64);
      const pkce = await generatePKCE();

      if (!(pkce?.challenge && pkce?.method)) {
        throw new Error("Failed to generate PKCE challenge");
      }

      const url = new URL(AUTHORIZATION_ENDPOINT);

      url.searchParams.set("client_id", options.clientId);
      url.searchParams.set("code_challenge", pkce.challenge);
      url.searchParams.set("code_challenge_method", pkce.method);
      url.searchParams.set("redirect_uri", options.redirectUri);
      url.searchParams.set("response_type", "code");
      url.searchParams.set("scope", scopes.join(" "));
      url.searchParams.set("state", state);
      url.searchParams.set("prompt", prompt);
      url.searchParams.set("access_type", accessType);

      return { url, state, pkce };
    },
    async validateAuthorizationCode(code: string, verifier: string) {
      if (!code || typeof code !== "string") {
        throw new Error("Invalid authorization code provided");
      }

      if (!verifier || typeof verifier !== "string") {
        throw new Error("Invalid code verifier provided");
      }

      try {
        const body = new URLSearchParams();

        body.set("client_id", options.clientId);
        body.set("client_secret", options.clientSecret);
        body.set("redirect_uri", options.redirectUri);
        body.set("grant_type", "authorization_code");
        body.set("code", code);
        body.set("code_verifier", verifier);

        const response = await fetch(TOKEN_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: body.toString(),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Token exchange failed with status ${response.status}`,
            {
              cause: errorText,
            },
          );
        }

        const json = await response.json();
        const parseSchemaResult = TokenEndpointResponseSchema.safeParse(json);

        if (!parseSchemaResult.success) {
          throw new Error(
            `Invalid token response format: ${parseSchemaResult.error.message}`,
          );
        }

        return parseSchemaResult.data;
      } catch (error) {
        if (error instanceof z.ZodError) throw error;
        throw new Error(`Failed to validate authorization code`, {
          cause: error,
        });
      }
    },
    async getUserInfo(result: z.infer<typeof TokenEndpointResponseSchema>) {
      try {
        if (!result || typeof result !== "object") {
          throw new Error("Invalid token response provided");
        }

        if (!result.id_token || typeof result.id_token !== "string") {
          throw new Error("Missing id_token in the token response");
        }

        const { payload } = await jose.jwtVerify(result.id_token, GOOGLE_JWKS, {
          issuer: "https://accounts.google.com",
          audience: options.clientId,
        });

        const parseResult = GoogleProfileSchema.safeParse(payload);
        if (!parseResult.success) {
          throw new Error(
            `Invalid user profile format: ${parseResult.error.message}`,
          );
        }

        return parseResult.data;
      } catch (error: unknown) {
        if (error instanceof jose.errors.JWTExpired) {
          throw new Error("ID token has expired");
        }
        if (error instanceof jose.errors.JWTClaimValidationFailed) {
          throw new Error("ID token claim validation failed");
        }
        if (error instanceof jose.errors.JWSSignatureVerificationFailed) {
          throw new Error("ID token signature verification failed");
        }
        throw new Error(
          `Failed to verify ID token: ${(error as Error).message}`,
        );
      }
    },
  };
}

export async function getUserInfo(
  clientId: string,
  result: z.infer<typeof TokenEndpointResponseSchema>,
) {
  try {
    if (!result || typeof result !== "object") {
      throw new Error("Invalid token response provided");
    }

    if (!result.id_token || typeof result.id_token !== "string") {
      throw new Error("Missing id_token in the token response");
    }

    const { payload } = await jose.jwtVerify(result.id_token, GOOGLE_JWKS, {
      issuer: "https://accounts.google.com",
      audience: clientId,
    });

    const parseResult = GoogleProfileSchema.safeParse(payload);
    if (!parseResult.success) {
      throw new Error(
        `Invalid user profile format: ${parseResult.error.message}`,
      );
    }

    return parseResult.data;
  } catch (error: unknown) {
    if (error instanceof jose.errors.JWTExpired) {
      throw new Error("ID token has expired");
    }
    if (error instanceof jose.errors.JWTClaimValidationFailed) {
      throw new Error("ID token claim validation failed");
    }
    if (error instanceof jose.errors.JWSSignatureVerificationFailed) {
      throw new Error("ID token signature verification failed");
    }
    throw new Error(`Failed to verify ID token: ${(error as Error).message}`);
  }
}
