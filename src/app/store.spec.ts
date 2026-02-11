import { TestBed } from '@angular/core/testing';
import { SequenceStore } from './store';
import { patchState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';
import * as vi from 'vitest';

vi.describe('SequenceStore', () => {
  let store: InstanceType<typeof SequenceStore>;

  vi.beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [SequenceStore],
    });

    store = TestBed.inject(SequenceStore);
    vi.clearAllMocks();
  });

  vi.describe('effect', () => {
    vi.describe('automatic continueToNextStep submission', () => {
      vi.it('should automatically submit when submit=true', async () => {
        const spy = vi.spyOn(store, 'continueToNextStep');

        patchState(unprotected(store), {
          currentValidationResult: {
            valid: true,
            submit: true,
            data: {
              foo: 'bar',
            },
          },
        });

        TestBed.tick();
        vi.expect(spy).toHaveBeenCalled();
      });

      vi.it('should not automatically submit when submit=false', async () => {
        const spy = vi.spyOn(store, 'continueToNextStep');

        patchState(unprotected(store), {
          currentValidationResult: {
            valid: true,
            submit: false,
            data: {
              foo: 'bar',
            },
          },
        });

        TestBed.tick();
        vi.expect(spy).not.toHaveBeenCalled();
      });
    });
  });
});
