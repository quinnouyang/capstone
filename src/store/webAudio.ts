import { StateCreator } from "zustand";
import type { ReactFlowSlice } from "./reactFlow";

export type AudioClipData = {
  file?: File;
  el: HTMLAudioElement;
  srcNode: MediaElementAudioSourceNode;
};

type State = {
  ctx: AudioContext;
  isPlaying: boolean;
  nodeAudioData: Map<string, AudioClipData>;

  startingNodes: string[];
  enabledNodes: string[];
  duration: number;
};

type Functions = {
  setIsPlaying: (isPlaying: boolean) => void;
  togglePlaying: () => void;
  playNodeEl: (id: string) => void;

  initAudioData: (id: string, el: HTMLAudioElement) => Promise<void>;
  updateAudioData: (id: string, data: Partial<AudioClipData>) => void;
  removeAudioData: (id: string, el: HTMLAudioElement) => void;
};

export type WebAudioSlice = State & Functions;

const sourceNodes = new WeakMap<
  HTMLAudioElement,
  MediaElementAudioSourceNode
>();

export const createWebAudioSlice: StateCreator<
  ReactFlowSlice & WebAudioSlice,
  [],
  [],
  WebAudioSlice
> = (set, get) => {
  const _ctx = new AudioContext();
  _ctx.suspend();

  return {
    ctx: _ctx,
    isPlaying: false,
    nodeAudioData: new Map(),

    startingNodes: [],
    enabledNodes: [],
    duration: 0,

    setIsPlaying: (isPlaying) => {
      set({ isPlaying });
      if (isPlaying) get().ctx.resume();
      else get().ctx.suspend();
    },
    togglePlaying: () => {
      get().setIsPlaying(!get().isPlaying);
      if (!get().isPlaying) return;
      const firstId = get().nodes.at(0)?.id;
      if (firstId) get().playNodeEl(firstId);
    },
    playNodeEl: (id) => {
      const el = get().nodeAudioData.get(id)?.el;
      if (!el) return console.warn("Could not find audio source", id);
      el.play();
    },

    initAudioData: async (id: string, el: HTMLAudioElement) => {
      let srcNode = sourceNodes.get(el);
      if (!srcNode) {
        srcNode = get().ctx.createMediaElementSource(el);
        sourceNodes.set(el, srcNode);
      }
      const previous = get().nodeAudioData.get(id);
      if (previous && previous.el !== el) {
        previous.el.pause();
        previous.srcNode.disconnect();
      }
      // Reconnect a cached source after an effect cleanup (including Strict Mode).
      srcNode.disconnect();
      srcNode.connect(get().ctx.destination);
      const data = { el, srcNode, file: previous?.file };
      set(({ nodeAudioData }) => ({
        nodeAudioData: new Map(nodeAudioData).set(id, data),
      }));

      if (!el.src || data.file) return;
      try {
        const response = await fetch(el.src);
        if (!response.ok) throw Error(`Audio fetch failed: ${response.status}`);
        const file = new File([await response.blob()], "init " + el.src);
        // A file selected during the fetch must win over the initial source.
        if (get().nodeAudioData.get(id) === data) {
          set(({ nodeAudioData }) => ({
            nodeAudioData: new Map(nodeAudioData).set(id, { ...data, file }),
          }));
        }
      } catch (error) {
        console.warn("Could not load initial audio file", id, error);
      }
    },
    updateAudioData: (id: string, data: Partial<AudioClipData>) => {
      const previous = get().nodeAudioData.get(id);
      if (!previous) return;
      const next = { ...previous, ...data };
      if (next.file && next.file !== previous.file) {
        const previousSrc = get().getNode(id).data.src;
        const src = URL.createObjectURL(next.file);
        get().updateNodeInfo(id, { src });
        next.el.src = src;
        if (previousSrc?.startsWith("blob:")) URL.revokeObjectURL(previousSrc);
      }
      set(({ nodeAudioData }) => {
        return {
          nodeAudioData: new Map(nodeAudioData).set(id, next),
        };
      });
    },
    removeAudioData: (id, el) => {
      const current = get().nodeAudioData.get(id);
      if (!current || current.el !== el) return;
      el.pause();
      current.srcNode.disconnect();
      set(({ nodeAudioData }) => {
        const next = new Map(nodeAudioData);
        next.delete(id);
        return { nodeAudioData: next };
      });
    },
  };
};
