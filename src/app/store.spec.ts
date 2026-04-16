import { TestBed } from '@angular/core/testing';
import { SequenceStore } from './store';
import { patchState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';
import { getTestStore } from './testing-tools';

describe('SequenceStore', () => {
  let store: InstanceType<typeof SequenceStore>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [SequenceStore],
    });

    store = TestBed.inject(SequenceStore);
    vi.clearAllMocks();
  });

  describe('effect', () => {
    describe('automatic continueToNextStep submission', () => {
      it('should automatically submit when submit=true', async () => {
        const spy = vi.spyOn(getTestStore(store), 'continueToNextStep');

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
        expect(spy).toHaveBeenCalled();
      });

      it('should not automatically submit when submit=false', async () => {
        const spy = vi.spyOn(getTestStore(store), 'continueToNextStep');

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
        expect(spy).not.toHaveBeenCalled();
      });
    });
  });
});
