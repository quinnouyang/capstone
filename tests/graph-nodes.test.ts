import { afterEach, describe, expect, it, vi } from "vitest";
import { createNodeStore } from "./helpers/node-store";

afterEach(() => vi.unstubAllGlobals());

describe("nodes", () => {
  it("uses increasing node IDs after a node is deleted", () => {
    const { store } = createNodeStore();
    const id = store.getState().nextNodeId();
    const node = { ...store.getState().nodes[0], id };
    store.getState().addNodes([node]);
    store.getState().onNodesChange([{ type: "remove", id }]);

    expect(id).toBe("node 3");
    expect(store.getState().nextNodeId()).toBe("node 4");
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
    const edge = { ...store.getState().edges[0], id: "new edge" };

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

describe("graph integrity", () => {
  it("removes incoming and outgoing edges in the same update as the node", () => {
    const { store } = createNodeStore();
    const id = store.getState().nodes[0].id;
    const snapshots: boolean[] = [];
    const unsubscribe = store.subscribe((state) => {
      if (!state.nodes.some((node) => node.id === id)) {
        snapshots.push(
          state.edges.some((edge) => edge.source === id || edge.target === id),
        );
      }
    });

    store.getState().removeNode(id);

    unsubscribe();
    expect(snapshots).toEqual([false]);
    expect(store.getState().getIncomingEdges(id)).toEqual([]);
    expect(store.getState().getOutgoingEdges(id)).toEqual([]);
  });

  it("rejects edges with missing endpoints without changing the graph", () => {
    const { store } = createNodeStore();
    const edges = store.getState().edges;

    expect(() =>
      store.getState().addEdges([
        {
          id: "bad",
          source: "missing",
          target: store.getState().nodes[0].id,
        },
      ]),
    ).toThrow();
    expect(store.getState().edges).toBe(edges);
  });

  it("updates incoming and outgoing queries when an edge changes", () => {
    const { store } = createNodeStore();
    const edge = store.getState().edges[0];
    const newTarget = store.getState().nodes[0].id;
    store.getState().getIncomingEdges(edge.target);

    store.getState().updateEdge(edge.id, { target: newTarget });

    expect(
      store
        .getState()
        .getIncomingEdges(newTarget)
        .some((item) => item.id === edge.id),
    ).toBe(true);
    expect(
      store
        .getState()
        .getIncomingEdges(edge.target)
        .some((item) => item.id === edge.id),
    ).toBe(false);
    expect(
      store
        .getState()
        .getOutgoingEdges(edge.source)
        .find((item) => item.id === edge.id)?.target,
    ).toBe(newTarget);
  });

  it("rejects duplicate edge IDs", () => {
    const { store } = createNodeStore();
    const edge = store.getState().edges[0];

    expect(() => store.getState().addEdges([edge])).toThrow(
      "Duplicate edge ID",
    );
  });
});

describe("connections", () => {
  it("preserves handles and allows parallel connections", () => {
    const { store } = createNodeStore();
    const [source, target] = store.getState().nodes;
    const connection = {
      source: source.id,
      target: target.id,
      sourceHandle: "out",
      targetHandle: "in",
    };

    store.getState().onConnect(connection);
    store.getState().onConnect(connection);

    const added = store.getState().edges.slice(-2);
    expect(added[0]).toMatchObject(connection);
    expect(added[1]).toMatchObject(connection);
    expect(added[0].id).not.toBe(added[1].id);
  });
});
