import type { Signal } from '@angular/core';
import type { SignalStoreFeature } from '@ngrx/signals';

type AnyFn = (...args: any[]) => any;

/**
 * Extracts the method-valued keys of a store instance, filtering out signals
 * (which are also callable) and non-function properties. Used as the return
 * type of `getTestStore` so `vi.spyOn(getTestStore(store), '...')` autocompletes
 * method names.
 */
export type StoreMethods<T> = {
  [K in keyof T as T[K] extends Signal<any>
    ? never
    : T[K] extends AnyFn
      ? K
      : never]: T[K];
};

export const METHOD_REGISTRY = '__testMethodRegistry__' as const;

/**
 * Signal store feature that replaces every method registered up to this point
 * with a dispatcher reading from a shared mutable registry on each call.
 * Inserted automatically between every pair of features by the
 * `vi.mock('@ngrx/signals', ...)` installed via `setupSignalStoreTesting()`.
 *
 * This only ever runs under Vitest — the mock that inserts it is registered
 * from the test setup file and does not exist in production or dev-serve
 * bundles.
 *
 * Idempotent: when the mock inserts it between every feature, it runs many
 * times against the same innerStore. It reuses any existing registry and
 * leaves already-wrapped methods alone, so the end state is always "one
 * dispatcher per method name, one shared registry".
 */
export function withTestingTools(): SignalStoreFeature {
  return ((store: any) => {
    const existingRegistry: Record<string, AnyFn> | undefined =
      store.props?.[METHOD_REGISTRY];
    const registry: Record<string, AnyFn> = existingRegistry ?? {};
    const wrapped: Record<string, AnyFn> = {};

    for (const key of Object.keys(store.methods)) {
      const original = store.methods[key] as AnyFn;
      if ((original as { __testRegistry__?: unknown }).__testRegistry__ === registry) {
        continue;
      }
      registry[key] = original;
      const dispatcher: AnyFn = function (this: unknown, ...args: unknown[]) {
        return registry[key].apply(this, args);
      };
      (dispatcher as { __testRegistry__?: unknown }).__testRegistry__ = registry;
      wrapped[key] = dispatcher;
    }

    return {
      ...store,
      methods: {
        ...store.methods,
        ...wrapped,
      },
      props: {
        ...store.props,
        [METHOD_REGISTRY]: registry,
      },
    };
  }) as unknown as SignalStoreFeature;
}

/**
 * Returns the mutable method registry attached by `withTestingTools()`.
 * Use with `vi.spyOn(getTestStore(store), 'methodName')` to spy on a method
 * that is called from inside an effect or from another store method.
 */
export function getTestStore<T extends object>(store: T): StoreMethods<T> {
  const registry = (store as any)[METHOD_REGISTRY];
  if (!registry) {
    throw new Error(
      'Store is not wrapped by withTestingTools(). ' +
        'Ensure setupSignalStoreTesting() is called from your test setup file.',
    );
  }
  return registry as StoreMethods<T>;
}
