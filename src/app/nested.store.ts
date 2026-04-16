import { effect } from '@angular/core';
import {
  patchState,
  signalStore,
  signalStoreFeature,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';

/**
 * Inner feature: owns its own state + a method. Deliberately kept minimal —
 * this feature exists only so the outer feature's effect has an inner-owned
 * method to call.
 */
function withInner() {
  return signalStoreFeature(
    withState<{ innerCount: number }>(() => ({ innerCount: 0 })),
    withMethods((store) => ({
      innerAction() {
        patchState(store, (s) => ({ innerCount: s.innerCount + 100 }));
      },
    })),
  );
}

/**
 * Outer feature: composes `withInner()` and adds its own layer. The outer
 * effect calls the INNER feature's method.
 *
 * This verifies that the `vi.mock` of `signalStoreFeature` reaches into
 * nested feature factories. A naive wrapper that only interleaves at the
 * outermost `signalStore(...)` would not cover this case.
 */
export function withNested() {
  return signalStoreFeature(
    withInner(),
    withState<{ outerValue: number }>(() => ({ outerValue: 0 })),
    withMethods((store) => ({
      outerBump() {
        patchState(store, (s) => ({ outerValue: s.outerValue + 1 }));
      },
    })),
    withHooks((store) => ({
      onInit: () => {
        effect(() => {
          if (store.outerValue() > 3) {
            store.innerAction();
          }
        });
      },
    })),
  );
}

export const NestedStore = signalStore(
  { providedIn: 'root' },
  withNested(),
);
