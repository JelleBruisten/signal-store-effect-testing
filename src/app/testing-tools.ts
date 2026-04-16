import type { Signal } from '@angular/core';
import type { SignalStoreFeature } from '@ngrx/signals';

type AnyFn = (...args: any[]) => any;

/**
 * Extracts the method-valued keys of a store instance, filtering out signals
 * (which are also callable) and non-function properties.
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
 * with a dispatcher that reads the real implementation from a mutable registry
 * on every call.
 *
 * This lets tests spy on a method even when it is invoked from inside an
 * `effect()` registered in a later `withHooks(...)` — the effect closes over
 * the dispatcher, and the dispatcher honors whatever is currently in the
 * registry.
 *
 * Placement rule: must sit AFTER the `withMethods` that registers the methods
 * you want to spy on, and BEFORE the `withHooks` that invokes them. Methods
 * added after `withTestingTools()` are not wrapped.
 */
export function withTestingTools(): SignalStoreFeature {
  return ((store: any) => {
    const registry: Record<string, AnyFn> = {};
    const wrapped: Record<string, AnyFn> = {};

    for (const key of Object.keys(store.methods)) {
      const original = store.methods[key] as AnyFn;
      registry[key] = original;
      wrapped[key] = function (this: unknown, ...args: unknown[]) {
        return registry[key].apply(this, args);
      };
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
 * Use together with `vi.spyOn(getTestStore(store), 'methodName')` to spy on
 * a method that is called from inside an effect.
 */
export function getTestStore<T extends object>(store: T): StoreMethods<T> {
  const registry = (store as any)[METHOD_REGISTRY];
  if (!registry) {
    throw new Error(
      'Store is not using withTestingTools(). ' +
        'Add withTestingTools() after withMethods and before any withHooks that calls those methods.',
    );
  }
  return registry as StoreMethods<T>;
}
