import { TestBed } from '@angular/core/testing';
import { CounterStore } from './counter.store';
import { getTestStore } from './testing-tools';

describe('CounterStore', () => {
  let store: InstanceType<typeof CounterStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(CounterStore);
    vi.clearAllMocks();
  });

  describe('auto-reset effect', () => {
    it('should call reset() when count reaches threshold', () => {
      const spy = vi.spyOn(getTestStore(store), 'reset');

      // threshold defaults to 5; effect resets when count > threshold,
      // so we need to cross it strictly.
      for (let i = 0; i < 6; i++) {
        store.increment();
      }

      TestBed.tick();
      expect(spy).toHaveBeenCalled();
    });

    it('should not call reset() below the threshold', () => {
      const spy = vi.spyOn(getTestStore(store), 'reset');

      store.increment();
      store.increment();

      TestBed.tick();
      expect(spy).not.toHaveBeenCalled();
    });
  });
});
