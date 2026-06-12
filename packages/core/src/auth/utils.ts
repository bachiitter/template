import { assert } from "@std/assert";
import { encodeBase64Url } from "@std/encoding";
import { Resource } from "sst/resource";
import { utf8Encoder } from "../utils/utf8";

const isProd = Resource.App.stage.includes("prod");

export const AUTH_COOKIE_NAMES = {
  SESSION: !isProd ? "__session_dev" : "__session",
  AUTH_STATE: !isProd ? "__oauth_state_dev" : "__oauth_state",
  CODE_VERIFIER: !isProd ? "__code_verifier_dev" : "__code_verifier",
  PASSKEY_CHALLENGE: !isProd
    ? "__passkey_challenge_dev"
    : "__passkey_challenge",
};

export function generateRandomString(length: number) {
  const requiredBytes = Math.ceil((length * 3) / 4);

  const buffer = new Uint8Array(requiredBytes);
  crypto.getRandomValues(buffer);

  const encoded = encodeBase64Url(buffer);
  return encoded.slice(0, length);
}

export async function generateCodeChallenge(
  codeVerifier: string,
  method: "plain" | "S256",
) {
  assert(codeVerifier, "codeVerifier");
  if (method === "plain") return codeVerifier;

  const data = utf8Encoder.encode(codeVerifier);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return encodeBase64Url(new Uint8Array(hash));
}

export async function generatePKCE() {
  const verifier = generateRandomString(64);

  const challenge = await generateCodeChallenge(verifier, "S256");

  return {
    verifier,
    challenge,
    method: "S256" as const,
  };
}

export function generateOTP(length: number) {
  const result: number[] = [];

  while (result.length < length) {
    const buffer = crypto.getRandomValues(new Uint8Array(length * 2));

    for (const byte of buffer) {
      if (byte < 250 && result.length < length) {
        result.push(byte % 10);
      }
    }
  }

  return result.join("");
}

export function uint8ArrayToBuffer(uint8Array: Uint8Array): Buffer {
  return Buffer.from(uint8Array);
}

export function bufferToUint8Array(buffer: Buffer): Uint8Array {
  return new Uint8Array(buffer);
}
export function base64ToBuffer(base64: string): Buffer {
  return Buffer.from(base64, "base64");
}

export function bufferToBase64(buffer: Buffer): string {
  return buffer.toString("base64");
}
