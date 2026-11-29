import { afterEach, describe, expect, it, vi } from "vitest";
import { createNodeStore } from "./helpers/node-store";
import { initNode } from "../src/components/AudioClipNode/utils";

afterEach(() => vi.unstubAllGlobals());

describe("nodes", () => {
  it("uses increasing node IDs after a node is deleted", () => {
    const { store } = createNodeStore();
    const node = initNode(store.getState().nextNodeIndex(), { x: 0, y: 0 });
    const { id } = node;
    store.getState().addNodes([node]);
    store.getState().onNodesChange([{ type: "remove", id }]);

    expect(id).toBe("node-3");
    expect(store.getState().nextNodeIndex()).toBe(4);
  });

  it("adds a node", () => {
    const { store } = createNodeStore();
    const node = { ...store.getState().nodes[0], id: "new node" };

    store.getState().addNodes([node]);

    expect(store.getState().nodes).toContainEqual(node);
    expect(store.getState().getNode(node.id)).toEqual(node);
  });

  it("returns updated node data", () => {
    const { store } = createNodeStore();
    const id = store.getState().nodes[0].id;

    store.getState().updateNodeInfo(id, { src: "/updated.wav" });

    expect(store.getState().getNode(id).data.src).toBe("/updated.wav");
  });

  it("updates a node's position", () => {
    const { store } = createNodeStore();
    const id = store.getState().nodes[0].id;
    const position = { x: 42, y: 24 };

    store.getState().onNodesChange([{ type: "position", id, position }]);

    expect(store.getState().getNode(id).position).toEqual(position);
  });

  it("removes a node", () => {
    const { store } = createNodeStore();
    const id = store.getState().nodes[0].id;

    store.getState().onNodesChange([{ type: "remove", id }]);

    expect(store.getState().nodes.some((node) => node.id === id)).toBe(false);
    expect(() => store.getState().getNode(id)).toThrow();
  });
});

describe("edges", () => {
  it("adds an edge", () => {
    const { store } = createNodeStore();
    const node = store.getState().nodes[0];
    const edge = { id: "new edge", source: node.id, target: node.id };

    store.getState().addEdges([edge]);

    expect(store.getState().edges).toContainEqual(edge);
    expect(store.getState().getEdge(edge.id)).toEqual(edge);
  });

  it("removes an edge", () => {
    const { store } = createNodeStore();
    const id = store.getState().edges[0].id;

    store.getState().onEdgesChange([{ type: "remove", id }]);

    expect(store.getState().edges.some((edge) => edge.id === id)).toBe(false);
    expect(() => store.getState().getEdge(id)).toThrow();
  });

  it("returns nodes connected by outgoing edges", () => {
    const { store } = createNodeStore();
    const edge = store.getState().edges[0];

    const outputs = store.getState().getOutputNodes(edge.source);

    expect(outputs).toContainEqual(store.getState().getNode(edge.target));
  });
});

describe("connections", () => {
  it("preserves the selected handles", () => {
    const { store } = createNodeStore();
    const [, target, source] = store.getState().nodes;
    const connection = {
      source: source.id,
      target: target.id,
      sourceHandle: "out",
      targetHandle: "in",
    };

    store.getState().onConnect(connection);

    expect(store.getState().edges.at(-1)).toMatchObject(connection);
  });

  it("allows only one edge from a source to a target", () => {
    const { store } = createNodeStore();
    const [, target, source] = store.getState().nodes;
    const connection = {
      source: source.id,
      target: target.id,
      sourceHandle: "out",
      targetHandle: "in",
    };

    store.getState().onConnect(connection);
    store.getState().onConnect({ ...connection, sourceHandle: "another" });

    expect(
      store
        .getState()
        .edges.filter(
          (edge) => edge.source === source.id && edge.target === target.id,
        ),
    ).toHaveLength(1);
  });
});
