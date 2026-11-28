import {
  Background,
  MiniMap,
  // OnConnectEnd,
  ReactFlow,
  SelectionMode,
  // useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

// import { useCallback } from "react";
import STORE_SELECTORS from "../store/store";
// import { initNode } from "./AudioClipNode/utils";
import AudioClipNode from "./AudioClipNode/AudioClipNode";
import DevTools from "./debug/Devtools";
import { useColorMode } from "./ui/color-mode";
// import { genId } from "./utils";

const NODE_TYPES = { audioTrackNode: AudioClipNode };

export default function Canvas() {
  const { colorMode } = useColorMode(); // [Bug] Redundant rerender
  // const { screenToFlowPosition } = useReactFlow(); // [Bug] Redundant rerender

  const nodes = STORE_SELECTORS.nodes();
  const edges = STORE_SELECTORS.edges();
  // const nodeCount = STORE_SELECTORS.nodeCount();
  // const edgeCount = STORE_SELECTORS.edgeCount();
  // const addNodes = STORE_SELECTORS.addNodes();
  // const addEdges = STORE_SELECTORS.addEdges();
  const onNodesChange = STORE_SELECTORS.onNodesChange();
  const onEdgesChange = STORE_SELECTORS.onEdgesChange();
  const onConnect = STORE_SELECTORS.onConnect();
  const devtoolsOpen = STORE_SELECTORS.devtoolsOpen();

  // TODO: Create a node when dragging and dropping an edge to empty canvas (shortcut to create a new node that is already connected to current)
  // const onConnectEnd = useCallback<OnConnectEnd>(
  //   (event, connectionState) => {
  //     // Skip if connection ends on a node (isValid) or no connection is in process (somehow)
  //     if (connectionState.isValid || !connectionState.fromNode) return;

  //     const { clientX, clientY } =
  //       "changedTouches" in event ? event.changedTouches[0] : event;

  //     const node = initNode(
  //       nodeCount,
  //       screenToFlowPosition({
  //         x: clientX,
  //         y: clientY,
  //       }),
  //     );

  //     const source = connectionState.fromNode.id;

  //     addNodes([node]);
  //     addEdges([
  //       {
  //         id: genId(edgeCount, "edge"),
  //         source,
  //         target: node.id,
  //         sourceHandle: "out",
  //         targetHandle: "in",
  //       },
  //     ]);
  //   },
  //   [nodeCount, edgeCount, addNodes, addEdges, screenToFlowPosition],
  // );

  return (
    <ReactFlow
      colorMode={colorMode} // [Bug] Redundant rerender
      nodes={nodes}
      edges={edges}
      fitView
      fitViewOptions={{ maxZoom: 1 }}
      onNodesChange={onNodesChange} // [Bug] Redundant rerender
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      // onConnectEnd={onConnectEnd}
      nodeTypes={NODE_TYPES}
      panOnScroll
      selectionOnDrag
      selectionMode={SelectionMode.Partial}
      zoomOnDoubleClick={false}
      proOptions={{ hideAttribution: true }}
    >
      <MiniMap />
      <Background />
      {devtoolsOpen && <DevTools />}
    </ReactFlow>
  );
}
