import type { KVNamespace } from "@cloudflare/workers-types";
import { joinKey, type StorageAdapter } from "./adapter";

interface CloudflareKVOptions {
  namespace: KVNamespace;
}

function createConcurrencyLimiter(maxConcurrency: number) {
  let activeOperations = 0;
  const pendingQueue: Array<() => void> = [];

  return <T>(operation: () => Promise<T>): Promise<T> =>
    new Promise((resolve, reject) => {
      const executeOperation = async () => {
        activeOperations++;
        try {
          const result = await operation();
          resolve(result);
        } catch (error) {
          reject(error);
        } finally {
          activeOperations--;
          if (pendingQueue.length > 0) {
            const nextOperation = pendingQueue.shift();
            if (nextOperation) {
              nextOperation();
            }
          }
        }
      };

      if (activeOperations < maxConcurrency) {
        executeOperation();
      } else {
        pendingQueue.push(executeOperation);
      }
    });
}

export function createKVStorageAdapter(
  options: CloudflareKVOptions,
): StorageAdapter {
  const PAGINATION_LIMIT = 1000;
  const MAX_CONCURRENT_READS = 50;
  const limiter = createConcurrencyLimiter(MAX_CONCURRENT_READS);

  return {
    async get<T>(keySegments: Array<string>): Promise<T | undefined> {
      const value = await options.namespace.get(joinKey(keySegments), "json");
      if (!value) return;
      return value as T;
    },

    async set(
      keySegments: Array<string>,
      value: unknown,
      expiration: number,
    ): Promise<void> {
      await options.namespace.put(joinKey(keySegments), JSON.stringify(value), {
        expiration,
      });
    },

    async remove(keySegments: Array<string>): Promise<void> {
      await options.namespace.delete(joinKey(keySegments));
    },

    async *scan(
      prefixSegments: Array<string>,
    ): AsyncIterable<[string, unknown]> {
      const searchPrefix = joinKey([...prefixSegments, ""]);
      let listPromise = options.namespace.list({
        prefix: searchPrefix,
        limit: PAGINATION_LIMIT,
      });

      while (true) {
        const result = await listPromise;
        const { keys, list_complete } = result;
        const cursor = (result as { cursor?: string }).cursor;

        if (!list_complete && cursor) {
          listPromise = options.namespace.list({
            prefix: searchPrefix,
            cursor,
            limit: PAGINATION_LIMIT,
          });
        }

        const fetchedValues = await Promise.all(
          keys.map((k) =>
            limiter(() =>
              options.namespace
                .get(k.name, "json")
                .then((value) =>
                  value === null
                    ? null
                    : ([k.name, value] as [string, unknown]),
                ),
            ),
          ),
        );

        for (const keyValuePair of fetchedValues) {
          if (keyValuePair !== null) {
            yield keyValuePair;
          }
        }

        if (list_complete) break;
      }
    },
  };
}
