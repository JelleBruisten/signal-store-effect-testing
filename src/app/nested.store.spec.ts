import { TestBed } from '@angular/core/testing';
import { NestedStore } from './nested.store';
import { getTestStore } from './testing-tools';

describe('NestedStore', () => {
  let store: InstanceType<typeof NestedStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(NestedStore);
    vi.clearAllMocks();
  });

  it('spies on an inner-feature method called from an outer-feature effect', () => {
    const spy = vi.spyOn(getTestStore(store), 'innerAction');

    for (let i = 0; i < 4; i++) {
      store.outerBump();
    }

    TestBed.tick();
    expect(spy).toHaveBeenCalled();
  });
});
