import { addEdge, applyEdgeChanges, applyNodeChanges } from "@xyflow/react";
import { StateCreator } from "zustand";
import { INIT_EDGES, INIT_NODES, initEdge } from "../components/consts";
import { upsertById } from "./utils";
import type { ReactFlowSlice } from "./reactFlow.types";
import type { WebAudioSlice } from "./webAudio";

export type { ReactFlowSlice } from "./reactFlow.types";

export const createReactFlowSlice: StateCreator<
  ReactFlowSlice & WebAudioSlice,
  [],
  [],
  ReactFlowSlice
> = (set, get) => ({
  nodes: INIT_NODES,
  edges: INIT_EDGES,
  // Temporary readable IDs for debugging; replace with durable IDs later.
  nextNodeNumber: INIT_NODES.length,

  nextNodeId: () => {
    const id = `node ${get().nextNodeNumber}`;
    set((state) => ({ nextNodeNumber: state.nextNodeNumber + 1 }));
    return id;
  },

  getNode: (id) => {
    const node = get().nodes.find((node) => node.id === id);
    if (!node) throw Error(`Could not find node of ID ${id}`);
    return node;
  },
  getEdge: (id) => {
    const edge = get().edges.find((edge) => edge.id === id);
    if (!edge) throw Error(`Could not find edge of ID ${id}`);
    return edge;
  },
  addNodes: (nodes) => {
    set((state) => ({ nodes: upsertById(state.nodes, nodes) }));
  },
  addEdges: (edges) => {
    set((state) => ({ edges: upsertById(state.edges, edges) }));
  },
  onNodesChange: (changes) => {
    const removedIds = new Set(
      changes
        .filter((change) => change.type === "remove")
        .map((change) => change.id),
    );
    const removedNodes = get().nodes.filter((node) => removedIds.has(node.id));
    set((state) => ({ nodes: applyNodeChanges(changes, state.nodes) }));
    for (const node of removedNodes) {
      if (
        !get().nodes.some((current) => current.id === node.id) &&
        node.data.src?.startsWith("blob:")
      ) {
        URL.revokeObjectURL(node.data.src);
      }
    }
  },
  onEdgesChange: (changes) => {
    set((state) => ({ edges: applyEdgeChanges(changes, state.edges) }));
  },
  onConnect: (connection) => {
    set((state) => ({
      edges: addEdge(
        initEdge(connection.source, connection.target),
        state.edges,
      ),
    }));
  },
  updateNodeInfo(id, data) {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, ...data } } : node,
      ),
    }));
  },
  getOutputNodes: (id) => {
    return get()
      .edges.filter((e) => e.source === id)
      .map((e) => get().getNode(e.target));
  },
});
