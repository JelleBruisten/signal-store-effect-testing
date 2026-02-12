import { TestBed } from '@angular/core/testing';
import { SequenceStore } from './store';
import { patchState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

describe('SequenceStore', () => {
  let store: InstanceType<typeof SequenceStore>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [SequenceStore, provideHttpClientTesting()],
    });

    store = TestBed.inject(SequenceStore);
    vi.clearAllMocks();
  });

  /**
   * When testing the SignalStore, spies don't work if a SignalStore's
   * method is called internally, like in `withHooks`.
   *
   * Although this is could lead to problems, generally speaking,
   * we should not spy on the class we actually want to test.
   *
   * A test should be decoupled as much as possible from the
   * implementation details.
   * The higher the coupling the more often the test needs to change
   * when we refactor something, although the API and functionality to
   * the outside stays 100% intact. The optimal test would only be
   * required to be updated, when the API changes.
   * At the other side, the test needs to know enough about the
   * class under test, that it can verify it works as expected.
   * Finding the balance between decoupling and knowledge on the
   * implementation is the art in testing.
   *
   * Whenever we trigger a method in the SignalStore, it results in
   * a change of the state and/or runs a side-effect like httpRequest
   * or another service.
   *
   * So we test either the state change and/or spy on the dependency that
   * the SignalStore has.
   */

  describe('effect', () => {
    describe('automatic continueToNextStep submission', () => {
      it('submits the form when submit is `true`', () => {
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
        const ctrl = TestBed.inject(HttpTestingController);
        ctrl.expectOne('badurl').flush(true);

        expect(store.submitted()).toBe(true);
      });

      it('should not automatically submit when submit=false', async () => {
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
        const ctrl = TestBed.inject(HttpTestingController);
        ctrl.verify();
      });

      it('can only spy from outside calls', async () => {
        const spy = vi.spyOn(store, 'continueToNextStep');
        store.continueToNextStep();
        expect(spy).toHaveBeenCalled();
      });
    });
  });
});
