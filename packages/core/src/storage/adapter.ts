const KEY_SEPARATOR = String.fromCharCode(0x1f);

export interface StorageAdapter {
  get<T>(key: Array<string>): Promise<T | undefined>;
  set(
    key: Array<string>,
    value: unknown,
    expiration: number | undefined,
  ): Promise<void>;
  remove(key: Array<string>): Promise<void>;
  scan(prefix: Array<string>): AsyncIterable<[string, any]>;
}

export function joinKey(keySegments: Array<string>): string {
  return keySegments.join(KEY_SEPARATOR);
}

export function splitKey(key: string): Array<string> {
  return key.split(KEY_SEPARATOR);
}

export namespace Storage {
  function sanitizeKey(keySegments: Array<string>): Array<string> {
    return keySegments.map((segment) => segment.replaceAll(KEY_SEPARATOR, ""));
  }

  export function get<T>(
    adapter: StorageAdapter,
    keySegments: Array<string>,
  ): Promise<T | null> {
    return adapter.get(sanitizeKey(keySegments)) as Promise<T | null>;
  }

  export function set(
    adapter: StorageAdapter,
    keySegments: Array<string>,
    value: unknown,
    expiration?: number,
  ): Promise<void> {
    return adapter.set(sanitizeKey(keySegments), value, expiration);
  }

  export function remove(
    adapter: StorageAdapter,
    keySegments: Array<string>,
  ): Promise<void> {
    return adapter.remove(sanitizeKey(keySegments));
  }

  export function scan<T>(
    adapter: StorageAdapter,
    keySegments: Array<string>,
  ): AsyncIterable<[string, T]> {
    return adapter.scan(sanitizeKey(keySegments));
  }
}
