import { applyNodeChanges, type Edge, type NodeChange } from "@xyflow/react";
import type { AudioClipNodeType } from "../components/AudioClipNode/utils";

/** Apply canvas changes and remove edges whose endpoints were deleted. */
export function applyGraphNodeChanges(
  nodes: AudioClipNodeType[],
  edges: Edge[],
  changes: NodeChange<AudioClipNodeType>[],
) {
  for (const change of changes) {
    if (change.type === "replace" && change.item.id !== change.id) {
      throw Error("A replacement node must keep its ID");
    }
  }

  const nextNodes = applyNodeChanges(changes, nodes);
  const ids = new Set(nextNodes.map((node) => node.id));
  if (ids.size !== nextNodes.length) throw Error("Duplicate node ID");

  if (!changes.some((change) => change.type === "remove")) {
    return { nodes: nextNodes, edges };
  }

  const remainingEdges = edges.filter(
    (edge) => ids.has(edge.source) && ids.has(edge.target),
  );
  return {
    nodes: nextNodes,
    edges: remainingEdges.length === edges.length ? edges : remainingEdges,
  };
}
