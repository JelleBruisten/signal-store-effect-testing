import { effect } from '@angular/core';
import {
  signalStore,
  signalStoreFeature,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';

export interface SequenceState {
  /**
   * Current validation result this is either:
   * ValidStepResult | ErrorStepResult | null
   */
  currentValidationResult: {
    valid: true;
    data: any | null;
    submit?: boolean;
  } | null;
}

export function withSequenceState<_>() {
  return signalStoreFeature(
    withState<SequenceState>(() => ({
      currentValidationResult: null,
    })),
    withMethods((store) => ({
      continueToNextStep() {},
    })),
    withHooks((store) => ({
      onInit: () => {
        effect(() => {
          const result = store.currentValidationResult();
          if (result?.valid && result.submit) {
            store.continueToNextStep();
          }
        });
      },
    }))
  );
}

export const SequenceStore = signalStore(withSequenceState());
