import { effect } from '@angular/core';
import {
  patchState,
  signalStore,
  signalStoreFeature,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';

interface CounterState {
  count: number;
  threshold: number;
}

/**
 * Example feature: an incrementable counter that auto-resets when it hits its
 * threshold. The auto-reset is performed by an `effect()` inside `withHooks`
 * that calls `reset()` — the same closure-capture pattern as SequenceStore.
 */
export function withCounter() {
  return signalStoreFeature(
    withState<CounterState>(() => ({ count: 0, threshold: 5 })),
    withMethods((store) => ({
      increment() {
        patchState(store, (s) => ({ count: s.count + 1 }));
      },
      reset() {
        patchState(store, { count: 0 });
      },
    })),
    withHooks((store) => ({
      onInit: () => {
        effect(() => {
          if (store.count() > store.threshold()) {
            store.reset();
          }
        });
      },
    })),
  );
}

export const CounterStore = signalStore(
  { providedIn: 'root' },
  withCounter(),
);
