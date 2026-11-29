import { Flex, Stack } from "@chakra-ui/react";
import { ReactFlowProvider } from "@xyflow/react";
import Canvas from "./components/Canvas";
import { Provider } from "./components/ui/provider";
import Sidebar from "./components/workspace/Sidebar";
import Toolbar from "./components/workspace/Toolbar/Toolbar";

export default function App() {
  return (
    <Provider>
      <ReactFlowProvider>
        <Flex w="100vw" h="100vh" direction="column">
          <Toolbar />
          <Stack flex="1" minH={0} position="relative">
            <Sidebar />
            <Canvas />
          </Stack>
        </Flex>
      </ReactFlowProvider>
    </Provider>
  );
}
