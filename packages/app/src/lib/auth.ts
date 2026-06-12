import { createClient } from "@kagii/openauth/client";
import { redirect } from "@tanstack/react-router";

const AUTH_CALLBACK_URL = `${window.location.origin}/callback`;

export const authClient = createClient({
  clientID: "template",
  issuer: import.meta.env.VITE_AUTH_URL,
});

export async function login() {
  const { challenge, url } = await authClient.authorize(
    AUTH_CALLBACK_URL,
    "code",
    {
      pkce: true,
      provider: "google",
    },
  );
  sessionStorage.setItem("challenge", JSON.stringify(challenge));
  location.href = url;
}

export async function callback(code: string, state: string) {
  const challenge = JSON.parse(sessionStorage.getItem("challenge")!);
  if (code) {
    if (state === challenge.state && challenge.verifier) {
      const exchanged = await authClient.exchange(
        code!,
        AUTH_CALLBACK_URL,
        challenge.verifier,
      );
      if (!exchanged.err) {
        sessionStorage.setItem("access", exchanged.tokens.access);
        localStorage.setItem("refresh", exchanged.tokens.refresh);
      }
    }

    throw redirect({
      to: "/",
    });
  }
}

export async function refreshTokens() {
  const access = sessionStorage.getItem("access") as string;
  const refresh = localStorage.getItem("refresh");
  if (!refresh) return;
  const next = await authClient.refresh(refresh, {
    access: access,
  });
  if (next.err) return;
  if (!next.tokens) return access;

  localStorage.setItem("refresh", next.tokens.refresh);
  sessionStorage.setItem("access", next.tokens.access);

  return next.tokens.access;
}

export async function getAccessToken() {
  const token = await refreshTokens();

  if (!token) {
    throw redirect({
      to: "/sign-in",
    });
  }

  return token;
}

export function logout() {
  localStorage.removeItem("refresh");
  sessionStorage.removeItem("access");

  throw redirect({
    to: "/sign-in",
  });
}
