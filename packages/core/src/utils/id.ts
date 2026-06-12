import { ulid } from "@std/ulid";

const prefixes = {
  user: "usr",
  workspace: "ws",
  key: "key",
  project: "proj",
} as const;

export const createId = ulid;

export function newId<TPrefix extends keyof typeof prefixes>(prefix: TPrefix) {
  return `${prefixes[prefix]}_${ulid()}` as const;
}
