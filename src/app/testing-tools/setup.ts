import { vi } from 'vitest';
import { withTestingTools } from './feature';

/**
 * Installs a `vi.mock` on `@ngrx/signals` that wraps `signalStore` and
 * `signalStoreFeature` with versions that auto-insert `withTestingTools()`
 * between every feature argument.
 *
 * Call once from your Vitest setup file (e.g. `src/test-setup.ts`). After
 * this runs, any store constructed in a test will have its methods
 * dispatchable through the shared registry, and `getTestStore(store)` returns
 * that registry for `vi.spyOn` to target.
 *
 * Note on hoisting: `vi.mock(...)` is statically hoisted by Vitest's
 * transformer when it appears at the top of a file. Because this call lives
 * inside a function imported from another module, it is NOT hoisted. It still
 * works because Vitest resolves the mock registration at runtime and the
 * setup file runs before any spec imports `@ngrx/signals`.
 */
export function setupSignalStoreTesting(): void {
  vi.mock('@ngrx/signals', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@ngrx/signals')>();

    type AnyFeature = unknown;

    const interleave = (features: AnyFeature[]): AnyFeature[] => {
      const out: AnyFeature[] = [];
      for (let i = 0; i < features.length; i++) {
        if (i > 0) {
          out.push(withTestingTools());
        }
        out.push(features[i]);
      }
      return out;
    };

    // `signalStore(...)` accepts either `[SignalStoreConfig, ...features]`
    // or `...features`. Only the first arg can be a config object (non-function).
    const wrappedSignalStore = ((...args: unknown[]) => {
      const hasConfig = args.length > 0 && typeof args[0] !== 'function';
      const config = hasConfig ? args[0] : undefined;
      const features = hasConfig ? args.slice(1) : args;
      const interleaved = interleave(features);
      return hasConfig
        ? (actual.signalStore as (...a: unknown[]) => unknown)(config, ...interleaved)
        : (actual.signalStore as (...a: unknown[]) => unknown)(...interleaved);
    }) as typeof actual.signalStore;

    // `signalStoreFeature(...)` has the same shape — optional input spec as
    // first arg followed by features.
    const wrappedSignalStoreFeature = ((...args: unknown[]) => {
      const hasInput = args.length > 0 && typeof args[0] !== 'function';
      const input = hasInput ? args[0] : undefined;
      const features = hasInput ? args.slice(1) : args;
      const interleaved = interleave(features);
      return hasInput
        ? (actual.signalStoreFeature as (...a: unknown[]) => unknown)(input, ...interleaved)
        : (actual.signalStoreFeature as (...a: unknown[]) => unknown)(...interleaved);
    }) as typeof actual.signalStoreFeature;

    return {
      ...actual,
      signalStore: wrappedSignalStore,
      signalStoreFeature: wrappedSignalStoreFeature,
    };
  });
}
