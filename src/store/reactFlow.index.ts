import type { Edge } from "@xyflow/react";
import type { AudioClipNodeType } from "../components/AudioClipNode/utils";
import { indexById } from "./utils";

/**
 * Returns a function that creates a cached ID-to-item map from an array.
 * The array reference is the cache key; a new array gets a new map.
 *
 * Example:
 * ```ts
 * const lookup = createIdLookup<{ id: string }>();
 * const items = [{ id: "A" }];
 * const map = lookup(items); // Builds the map: "A" -> items[0]
 * map.get("A");             // Returns items[0]
 * lookup(items);            // Reuses the cached map
 * lookup([{ id: "B" }]);    // Builds a map for the new array
 * ```
 * Each lookup function has its own cache. WeakMap entries can be collected
 * when their arrays are no longer referenced.
 */
function createIdLookup<T extends { id: string }>() {
  const cache = new WeakMap<T[], Map<string, T>>();

  return (arr: T[]) => {
    let index = cache.get(arr);

    if (!index) {
      index = indexById(arr);
      cache.set(arr, index);
    }

    return index;
  };
}

export const nodesById = createIdLookup<AudioClipNodeType>();

type EdgeIndex = {
  byId: Map<string, Edge>;
  outgoing: Map<string, Edge[]>;
  incoming: Map<string, Edge[]>;
};
const edgeIndexes = new WeakMap<Edge[], EdgeIndex>();

export function indexEdges(edges: Edge[]): EdgeIndex {
  let index = edgeIndexes.get(edges);

  if (!index) {
    index = { byId: new Map(), outgoing: new Map(), incoming: new Map() };

    for (const edge of edges) {
      index.byId.set(edge.id, edge);

      for (const [map, id] of [
        [index.outgoing, edge.source],
        [index.incoming, edge.target],
      ] as const) {
        const list = map.get(id) ?? [];
        list.push(edge);
        map.set(id, list);
      }
    }

    edgeIndexes.set(edges, index);
  }
  return index;
}

export function validateEdges(nodes: AudioClipNodeType[], edges: Edge[]) {
  const nodeIds = nodesById(nodes);
  const edgeIds = new Set<string>();

  for (const edge of edges) {
    if (edgeIds.has(edge.id)) throw Error(`Duplicate edge ID ${edge.id}`);
    if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
      throw Error(`Edge ${edge.id} references a missing node`);
    }
    edgeIds.add(edge.id);
  }
}
