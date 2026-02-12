import { HttpClient } from '@angular/common/http';
import { effect, inject } from '@angular/core';
import {
  patchState,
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
  submitted: boolean;
}

export function withSequenceState<_>() {
  return signalStoreFeature(
    withState<SequenceState>(() => ({
      currentValidationResult: null,
      submitted: false,
    })),
    withMethods((store, httpClient = inject(HttpClient)) => ({
      continueToNextStep() {
        httpClient.post('badurl', {}).subscribe(() => {
          patchState(store, { submitted: true });
        });
      },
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
