import { afterEach, describe, expect, it, vi } from "vitest";
import { createAudioElement, createNodeStore } from "./helpers/node-store";

afterEach(() => vi.unstubAllGlobals());

describe("audio nodes", () => {
  it("sets the file URL on the graph node and audio element", async () => {
    const { store } = createNodeStore();
    const id = store.getState().nodes[0].id;
    const element = createAudioElement();
    const file = {} as File;
    vi.stubGlobal("URL", { createObjectURL: vi.fn(() => "blob:clip") });
    await store.getState().initAudioData(id, element);

    store.getState().updateAudioData(id, { file });

    expect(element.src).toBe("blob:clip");
    expect(store.getState().getNode(id).data.src).toBe("blob:clip");
    expect(store.getState().nodeAudioData.get(id)?.file).toBe(file);
  });

  it("releases the previous URL when replacing a file", async () => {
    const { store } = createNodeStore();
    const id = store.getState().nodes[0].id;
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", {
      createObjectURL: vi
        .fn()
        .mockReturnValueOnce("blob:first")
        .mockReturnValueOnce("blob:second"),
      revokeObjectURL,
    });
    await store.getState().initAudioData(id, createAudioElement());
    store.getState().updateAudioData(id, { file: {} as File });

    store.getState().updateAudioData(id, { file: {} as File });

    expect(revokeObjectURL).toHaveBeenCalledWith("blob:first");
  });

  it("disconnects and removes audio data on cleanup", async () => {
    const { store, source } = createNodeStore();
    const id = store.getState().nodes[0].id;
    const element = createAudioElement();
    await store.getState().initAudioData(id, element);
    source.disconnect.mockClear();

    store.getState().removeAudioData(id, element);

    expect(source.disconnect).toHaveBeenCalledOnce();
    expect(store.getState().nodeAudioData.has(id)).toBe(false);
  });

  it("releases the file URL when deleting a node", async () => {
    const { store } = createNodeStore();
    const id = store.getState().nodes[0].id;
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", {
      createObjectURL: vi.fn(() => "blob:clip"),
      revokeObjectURL,
    });
    await store.getState().initAudioData(id, createAudioElement());
    store.getState().updateAudioData(id, { file: {} as File });

    store.getState().onNodesChange([{ type: "remove", id }]);

    expect(revokeObjectURL).toHaveBeenCalledWith("blob:clip");
  });

  it("keeps a newer audio registration when the old element unmounts", async () => {
    const { store } = createNodeStore();
    const id = store.getState().nodes[0].id;
    const oldElement = createAudioElement();
    const newElement = createAudioElement();
    await store.getState().initAudioData(id, oldElement);
    await store.getState().initAudioData(id, newElement);

    store.getState().removeAudioData(id, oldElement);

    expect(store.getState().nodeAudioData.get(id)?.el).toBe(newElement);
  });
  it("reconnects an audio element after cleanup", async () => {
    const { store, source } = createNodeStore();
    const id = store.getState().nodes[0].id;
    const element = createAudioElement();
    await store.getState().initAudioData(id, element);
    store.getState().removeAudioData(id, element);
    source.connect.mockClear();

    await store.getState().initAudioData(id, element);

    expect(store.getState().nodeAudioData.get(id)?.el).toBe(element);
    expect(source.connect).toHaveBeenCalledOnce();
  });
});
