import { vi } from "vitest";
import { createStore } from "zustand/vanilla";
import {
  createReactFlowSlice,
  type ReactFlowSlice,
} from "../../src/store/reactFlow";
import {
  createWebAudioSlice,
  type WebAudioSlice,
} from "../../src/store/webAudio";

/**
 * Create an isolated graph and audio store for a test.
 * Call vi.unstubAllGlobals() after each test to restore AudioContext.
 */
export function createNodeStore() {
  const createSource = () => ({ connect: vi.fn(), disconnect: vi.fn() });
  const source = createSource();

  // The audio slice creates a context immediately, even in graph-only tests.
  // Vitest runs in Node, so provide the small browser API surface we use.
  class MockAudioContext {
    destination = {};
    suspend = vi.fn();
    resume = vi.fn();
    createMediaElementSource = vi.fn(createSource).mockReturnValueOnce(source);
  }

  vi.stubGlobal("AudioContext", MockAudioContext);
  // Use the same slices together as the app, without mounting React.
  const store = createStore<ReactFlowSlice & WebAudioSlice>()((...args) => ({
    ...createReactFlowSlice(...args),
    ...createWebAudioSlice(...args),
  }));
  // Expose the first source so audio tests can check its connections.
  return { store, source };
}

/** Create the portion of an audio element used by the store tests. */
export function createAudioElement() {
  return { src: "", pause: vi.fn() } as unknown as HTMLAudioElement;
}
