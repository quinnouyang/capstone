import type { XYPosition } from "@xyflow/react";

import type { Node } from "@xyflow/react";

export type AudioClipInfo = {
  // name: string;
  src?: string;
};

export type AudioClipNodeType = Node<AudioClipInfo, "audioTrackNode">;

export function initNode(
  idx: number,
  position: XYPosition,
  src?: string,
): AudioClipNodeType {
  return {
    id: `node-${idx}`,
    position,
    data: {
      src,
    },
    type: "audioTrackNode",
    dragHandle: ".drag-handle",
    origin: [0, 0.5],
  };
}
