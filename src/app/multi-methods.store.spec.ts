import { TestBed } from '@angular/core/testing';
import { MultiMethodsStore } from './multi-methods.store';
import { getTestStore } from './testing-tools';

describe('MultiMethodsStore', () => {
  let store: InstanceType<typeof MultiMethodsStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(MultiMethodsStore);
    vi.clearAllMocks();
  });

  it('spying on a method defined in an earlier withMethods catches calls from a later withMethods', () => {
    const spy = vi.spyOn(getTestStore(store), 'persist');

    store.commit();

    expect(spy).toHaveBeenCalledOnce();
  });

  it('spying on a method defined in a later withMethods catches calls from an effect', () => {
    const spy = vi.spyOn(getTestStore(store), 'commit');

    for (let i = 0; i < 11; i++) {
      store.bump();
    }

    TestBed.tick();
    expect(spy).toHaveBeenCalled();
  });

  it('spying on the earliest method catches the full chain: effect → commit → persist', () => {
    const spy = vi.spyOn(getTestStore(store), 'persist');

    for (let i = 0; i < 11; i++) {
      store.bump();
    }

    TestBed.tick();
    expect(spy).toHaveBeenCalled();
  });
});
