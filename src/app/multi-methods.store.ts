import { effect } from '@angular/core';
import {
  patchState,
  signalStore,
  signalStoreFeature,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';

interface MultiMethodsState {
  value: number;
  lastAction: string;
}

/**
 * Exercises the cross-`withMethods` scenario:
 *
 *   withMethods(A) — defines `persist`
 *   withMethods(B) — defines `commit`, which calls `store.persist()`
 *   withHooks     — effect calls `commit()` when value crosses 10
 */
export function withMultiMethods() {
  return signalStoreFeature(
    withState<MultiMethodsState>(() => ({ value: 0, lastAction: 'none' })),
    withMethods((store) => ({
      persist() {
        patchState(store, { lastAction: 'persisted' });
      },
    })),
    withMethods((store) => ({
      bump() {
        patchState(store, (s) => ({ value: s.value + 1 }));
      },
      commit() {
        store.persist();
      },
    })),
    withHooks((store) => ({
      onInit: () => {
        effect(() => {
          if (store.value() > 10) {
            store.commit();
          }
        });
      },
    })),
  );
}

export const MultiMethodsStore = signalStore(
  { providedIn: 'root' },
  withMultiMethods(),
);
