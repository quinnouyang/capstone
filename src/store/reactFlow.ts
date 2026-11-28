import { addEdge, applyEdgeChanges } from "@xyflow/react";
import { StateCreator } from "zustand";
import { INIT_EDGES, INIT_NODES, initEdge } from "../components/consts";
import { applyGraphNodeChanges } from "./reactFlow.changes";
import { indexEdges, nodesById, validateEdges } from "./reactFlow.index";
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
    const node = nodesById(get().nodes).get(id);
    if (!node) throw Error(`Could not find node of ID ${id}`);
    return node;
  },
  getEdge: (id) => {
    const edge = indexEdges(get().edges).byId.get(id);
    if (!edge) throw Error(`Could not find edge of ID ${id}`);
    return edge;
  },

  addNodes: (nodes) => {
    set((state) => ({ nodes: upsertById(state.nodes, nodes) }));
  },
  removeNode: (id) => get().onNodesChange([{ type: "remove", id }]),

  addEdges: (edges) => {
    set((state) => {
      const next = [...state.edges, ...edges];
      validateEdges(state.nodes, next);
      return { edges: next };
    });
  },
  updateEdge: (id, patch) => {
    set((state) => {
      if (!indexEdges(state.edges).byId.has(id))
        throw Error(`Could not find edge of ID ${id}`);
      const edges = state.edges.map((edge) =>
        edge.id === id ? { ...edge, ...patch, id } : edge,
      );
      validateEdges(state.nodes, edges);
      return { edges };
    });
  },
  removeEdge: (id) => get().onEdgesChange([{ type: "remove", id }]),

  getOutgoingEdges: (id) => [
    ...(indexEdges(get().edges).outgoing.get(id) ?? []),
  ],
  getIncomingEdges: (id) => [
    ...(indexEdges(get().edges).incoming.get(id) ?? []),
  ],
  getOutputNodes: (id) =>
    get()
      .getOutgoingEdges(id)
      .map((edge) => get().getNode(edge.target)),

  onNodesChange: (changes) => {
    const removed = new Set(
      changes
        .filter((change) => change.type === "remove")
        .map((change) => change.id),
    );
    const removedNodes = get().nodes.filter((node) => removed.has(node.id));
    set((state) => applyGraphNodeChanges(state.nodes, state.edges, changes));
    for (const node of removedNodes) {
      if (
        !nodesById(get().nodes).has(node.id) &&
        node.data.src?.startsWith("blob:")
      ) {
        URL.revokeObjectURL(node.data.src);
      }
    }
  },
  onEdgesChange: (changes) => {
    set((state) => {
      const edges = applyEdgeChanges(changes, state.edges);
      validateEdges(state.nodes, edges);
      return { edges };
    });
  },

  onConnect: (connection) => {
    set((state) => {
      const edges = addEdge(
        initEdge(connection.source, connection.target),
        state.edges,
      );
      validateEdges(state.nodes, edges);
      return { edges };
    });
  },
  updateNodeInfo(id, data) {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, ...data } } : node,
      ),
    }));
  },
});
