import type {
  Edge,
  OnConnect,
  OnEdgesChange,
  OnNodesChange,
} from "@xyflow/react";
import type { AudioClipNodeType } from "../components/AudioClipNode/utils";

type GraphState = {
  nodes: AudioClipNodeType[];
  edges: Edge[];
  nextNodeNumber: number;
};

type GraphActions = {
  nextNodeId: () => string;
  getNode: (id: string) => AudioClipNodeType;
  getEdge: (id: string) => Edge;
  addNodes: (nodes: AudioClipNodeType[]) => void;
  addEdges: (edges: Edge[]) => void;

  onNodesChange: OnNodesChange<AudioClipNodeType>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;

  updateNodeInfo: (id: string, data: AudioClipNodeType["data"]) => void;
  getOutputNodes: (id: string) => AudioClipNodeType[];
};

export type ReactFlowSlice = GraphState & GraphActions;
