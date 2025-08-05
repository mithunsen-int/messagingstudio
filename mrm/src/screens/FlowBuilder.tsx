import ChevronEdge from '@/components/ChevronEdge';
import CarouselNode from '@/components/nodes/CarouselNode.tsx';
import NodeControl from '@/components/nodes/NodeControl.tsx';
import SuggestionsNode from '@/components/nodes/SuggestionsNode.tsx';
import UserNode from '@/components/nodes/UserNode.tsx';
import { StudioHeader } from '@/components/StudioHeader.tsx';
import { ApiError } from '@/utils/MobucksApi.ts';
import { MrsApi } from '@/utils/MrsApi.ts';
import { BEdge, Design, Flow, Message, NodeObj, User } from '@/utils/types.tsx';
import {
  addEdge,
  applyEdgeChanges,
  Background,
  BackgroundVariant,
  Connection,
  Controls,
  EdgeTypes,
  MiniMap,
  OnConnect,
  OnEdgesChange,
  Panel,
  ReactFlow,
  useEdgesState,
  useNodesState,
  useReactFlow,
  XYPosition,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { EventEmitter } from 'events';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { redirect, useLoaderData } from 'react-router-dom';
import './FlowBuilder.scss';

/* const nodeTypes = {
  rich_card: CarouselNode,
  carousel: CarouselNode,
  suggestions: SuggestionsNode,
  usernode: UserNode,
}; */
const edgeTypes = { chevron: ChevronEdge };

const FlowBuilder = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges] = useEdgesState([]);
  const designId = useLoaderData() as string;
  const [design, setDesign] = useState<Design>(null);
  const [flows, setFlows] = useState<Flow[]>([]);
  const { fitView, fitBounds, getNode } = useReactFlow();
  const mainEventEmitter = new EventEmitter();
  const [settingsShown, setSettingsShown] = useState(false);
  const [user, setUser] = useState<User>(null);

  // const nodeTypes = useMemo(
  //     () => ({
  //         carousel: (props) => <CarouselNode {...props} edges={edges} />,
  //         suggestions: (props) => <SuggestionsNode {...props} edges={edges} />,
  //         usernode: (props) => <UserNode {...props} edges={edges} />,
  //  }),
  //     [edges]
  // );

  // ...inside your FlowBuilder component:
  const nodeTypes = useMemo(
    () => ({
      rich_card: (props) => <CarouselNode {...props} firstFlow={design?.first_flow} />,
      carousel: (props) => <CarouselNode {...props} firstFlow={design?.first_flow} />,
      suggestions: (props) => <SuggestionsNode {...props} firstFlow={design?.first_flow} />,
      usernode: (props) => <UserNode {...props} firstFlow={design?.first_flow} />,
    }),
    [design?.first_flow],
  );

  const initDesign = () => {
    MrsApi.getDesign(designId)
      .then((d) => {
        const newD = d as Design;
        setDesign(newD);
        console.log('newD', newD);
        console.log('design', design);

        fromFlowIdToNodes(newD['flows'], newD['metadata']).then((n) => {
          setNodes(n);
        });
        fromEdgeIdsToEdges(newD['edges'], newD['metadata']).then((edge) => {
          setEdges(edge);
        });
        MrsApi.getUser()
          .then((u) => {
            const user = u as User;
            setUser(user);
          })
          .catch((err) => {
            console.log(err);
          });
      })
      .catch((apiError: ApiError) => {
        console.error('Error fetching design:', apiError);
        return;
      });
  };

  useEffect(() => {
    initDesign();
  }, [designId]);

  const fromFlowIdToNodes = async (flowIds: string[], metadata: Record<string, string> = {}) => {
    //console.log(flowIds)
    const n: any[] = [];
    const fflows: Flow[] = [];
    for (const flowId of flowIds) {
      try {
        const flow = (await MrsApi.getFlow(flowId)) as Flow;
        flow.type = flow.type != 'text' ? flow.type : 'suggestions';
        fflows.push(flow);
        //console.log(flow)
        if (flow.type == 'text2') {
          n.push({
            id: flow._id,
            position: { x: flow.position_x, y: flow.position_y },
            type: flow.type,
            data: { label: flow.name, designMetadata: metadata },
          });
        } else {
          const flowmessage = (await MrsApi.getMessage(flow.messages[0])) as any as Message;
          if (flowmessage.rich_message && flowmessage.rich_message.suggestions) {
            n.push({
              id: flow._id,
              position: { x: flow.position_x, y: flow.position_y },
              type: flow.type,
              data: {
                label: flow.name,
                designMetadata: metadata,
                rich_message: flowmessage.rich_message,
                handleCount: flowmessage.rich_message.suggestions.length,
                message: flowmessage,
              },
            });
          } else {
            if (flowmessage.rich_message) {
              n.push({
                id: flow._id,
                position: { x: flow.position_x, y: flow.position_y },
                type: flow.type,
                data: {
                  label: flow.name,
                  designMetadata: metadata,
                  message: flowmessage,
                  rich_message: flowmessage.rich_message,
                },
              });
            } else {
              n.push({
                id: flow._id,
                position: { x: flow.position_x, y: flow.position_y },
                type: flow.type,
                data: { label: flow.name, designMetadata: metadata || {}, message: flowmessage },
              });
            }
          }
        }
      } catch (e) {
        console.log(e);
      }
    }
    setFlows(fflows);
    return n;
  };

  const fromEdgeIdsToEdges = async (edgeIds: string[], metadata?: Record<string, string>) => {
    //console.log(edgeIds)
    const e: any[] = [];
    for (const edgeId of edgeIds) {
      try {
        const edge = (await MrsApi.getEdge(edgeId)) as any as BEdge;
        //console.log(edge)
        if (metadata && metadata['show_id'] && metadata['show_id'] == 'true') {
          const additional_id = await MrsApi.getMobucksId(edge.source, edge._id, edge.label);
          e.push({
            id: edge._id,
            label: (edge.label || null) + '  -   ' + additional_id['id']['postback_id'] + '',
            type: edge.type,
            source: edge.source,
            target: edge.target,
            sourceHandle: edge.sourceHandle,
          });
        } else {
          e.push({
            id: edge._id,
            label: edge.label || null,
            type: edge.type,
            source: edge.source,
            target: edge.target,
            sourceHandle: edge.sourceHandle,
          });
        }
      } catch (e) {
        console.log(e);
      }
    }
    return e;
  };

  const prepareFirstFlowInfo = async () => {
    try {
      await MrsApi.prepareFirstFlow(designId);
      const designInfo = await MrsApi.getDesign(designId);
      setDesign(designInfo as Design);
    } catch (error) {
      console.error('Error fetching first flow:', error);
    }
  };

  const onConnect: OnConnect = useCallback(
    (connection: Connection) => {
      //console.log(connection)
      setEdges((eds) => addEdge(connection, eds));
      if (connection.source == connection.target) {
        return;
      }
      if (!connection.source || !connection.target) {
        return;
      }
      const sourceHandle = connection.sourceHandle || 'default_0';
      console.log('adding edge ' + sourceHandle);

      updateSuggestionInNode(connection);
    },
    [setEdges, nodes],
  );

  const updateSuggestionInNode = async (connection: Connection) => {
    const res = (await MrsApi.addEdge(
      designId,
      connection.source,
      connection.target,
      connection.sourceHandle,
    ).then((data) => {
      MrsApi.getDesign(designId).then((newD) => {
        fromEdgeIdsToEdges(newD['edges'], newD['metadata']).then((edge) => {
          setEdges(edge);
        });
      });

      return data;
    })) as any;

    prepareFirstFlowInfo();

    if (connection.sourceHandle.split('_')[0] === 'card') {
      setNodes((prevNodes) =>
        prevNodes.map((node) => {
          if (node.id !== connection.source) return node;

          const updatedCards = node.data.message?.rich_message?.cards.map((card) => {
            const suggestionIndex = card.suggestions.findIndex(
              (suggestion) => suggestion.id === connection.sourceHandle.split('_')[1],
            );
            if (suggestionIndex !== -1) {
              // Create a new array of suggestions with the updated suggestion
              const updatedSuggestions = [...card.suggestions];
              updatedSuggestions[suggestionIndex] = {
                ...updatedSuggestions[suggestionIndex],
                target_flow: res.target,
                edge_id: res._id,
              };

              // Return a new card object with the updated suggestions
              return { ...card, suggestions: updatedSuggestions };
            }
            return card;
          });
          return {
            ...node,
            data: {
              ...node.data,
              message: {
                ...node.data.message,
                rich_message: {
                  ...node.data.message.richMessage,
                  cards: updatedCards,
                },
              },
            },
          };
        }),
      );
      console.log('UpdatedNodes', nodes);
      return;
    }

    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        if (node.id !== connection.source) return node;
        // Get the existing suggestions array safely
        const suggestions = node.data?.message?.rich_message?.suggestions || [];

        // Update the specific suggestion
        const updatedSuggestions = suggestions.map((suggestion) =>
          suggestion.id === connection.sourceHandle.split('_')[1]
            ? { ...suggestion, target_flow: res.target, edge_id: res._id } // Update only the matching suggestion
            : suggestion,
        );
        console.log('UpdatedSuggestions', updatedSuggestions);
        console.log('Suggestions', suggestions);

        // Return updated node
        return {
          ...node,
          data: {
            ...node.data,
            message: {
              ...node.data.message,
              rich_message: {
                ...node.data.message.rich_message,
                suggestions: updatedSuggestions,
              },
            },
          },
        };
      }),
    );
  };

  const duplicateNode = async (nodeId: string) => {
    console.log('dublicating Node', nodeId);
    const originalNode = getNode(nodeId);

    const newY = originalNode ? originalNode.position.y + originalNode.measured.height + 100 : 100;

    const messageId: Message = await addMessage(
      {
        type: originalNode.type,
        from_bot: originalNode.type != 'usernode',
        rich_message: originalNode.data.rich_message,
        text: originalNode.data.message['text'],
        metadata: originalNode.data.message['metadata'],
      },
      { x: originalNode ? originalNode.position.x : 200, y: newY },
    );
    const message: Message = await MrsApi.getMessage(messageId._id);
    const newNode: NodeObj = {
      id: message.flow,
      position: { x: originalNode ? originalNode.position.x : 200, y: newY },
      data: {
        id: message.flow,
        label: '',
        designMetadata: design['metadata'],
        rich_message: message.rich_message,
        handleCount: 0,
        message: message,
      },
      type: originalNode.type,
    };
    setNodes((nds) => [...nds, newNode]);
    if (newNode) {
      changeBound(newNode.id, 1);
    }
  };

  const addNode = async (cardType) => {
    if (cardType) {
      const lastNode = nodes[nodes.length - 1]; // Get last node

      const lastNodeMeasuredHeight = lastNode ? getNode(lastNode.id).measured.height : 100;
      const newY = lastNode ? lastNode.position.y + lastNodeMeasuredHeight + 100 : 100; // Space below last node
      let richMessage = { cards: [], suggestions: [] };
      if (cardType == 'rich_card') {
        richMessage = {
          cards: [
            {
              title: '',
              description: '',
              height: 'MEDIUM_HEIGHT',
              width: 'MEDIUM_WIDTH',
              orientation: 'VERTICAL',
              suggestions: [],
            },
          ],
          suggestions: [],
        };
      } else if (cardType == 'carousel') {
        richMessage = {
          cards: [
            {
              title: '',
              description: '',
              height: 'MEDIUM_HEIGHT',
              width: 'MEDIUM_WIDTH',
              orientation: 'VERTICAL',
              suggestions: [],
            },
            {
              title: '',
              description: '',
              height: 'MEDIUM_HEIGHT',
              width: 'MEDIUM_WIDTH',
              orientation: 'VERTICAL',
              suggestions: [],
            },
          ],
          suggestions: [],
        };
      }

      const messageId: Message = await addMessage(
        {
          type: cardType,
          from_bot: cardType != 'usernode',
          rich_message: richMessage,
        },
        { x: lastNode ? lastNode.position.x : 200, y: newY },
      );
      const message: Message = await MrsApi.getMessage(messageId._id);
      const newNode: NodeObj = {
        id: message.flow,
        position: { x: lastNode ? lastNode.position.x : 200, y: newY },
        data: {
          id: message.flow,
          label: '',
          designMetadata: design['metadata'],
          rich_message: message.rich_message,
          handleCount: 0,
          message: message,
        },
        type: cardType,
      };

      setNodes((nds) => [...nds, newNode]);
      setDesign((prevDesign) => ({
        ...prevDesign, // Keep existing properties
        flows: [...prevDesign.flows, message.flow], // Append new flow
      }));
      console.log('addNode-design', design);
      prepareFirstFlowInfo();
      if (newNode) {
        changeBound(newNode.id, 1);
      }
    }
  };

  const changeBound = (nodeId: string, padding: number) => {
    setTimeout(() => {
      const node = getNode(nodeId);
      const { x, y } = node.position;

      // Define the bounding box around the node
      const bounds = {
        x: x, // Offset to give some padding
        y: y + 20,
        width: node.measured.width,
        height: node.measured.height,
      };
      fitBounds(bounds, { duration: 800, padding: padding });
    }, 200);
  };

  const onNodeDragStop = (e, data) => {
    MrsApi.updateFlow(
      data.data.message.flow,
      data.data.message.text,
      data.position.x,
      data.position.y,
    );
  };

  const updateNodeData = useCallback((nodeId: string, message: Message, position: XYPosition) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: { ...node.data, message: message, rich_message: message.rich_message },
            }
          : node,
      ),
    );
  }, []);

  const addMessage = async (message: Message, position: XYPosition) => {
    if (!designId) {
      throw new Error('Design ID is null');
    }
    if (!message.flow) {
      const center: XYPosition = { x: position.x, y: position.y };
      const newFlow = (await MrsApi.addFlow(designId, message.text, center.x, center.y)) as Flow;
      if (!newFlow) {
        throw new Error('Flow ID is null');
      }
      const fullFlowObject = (await MrsApi.getFlow(newFlow._id)) as Flow;
      if (!fullFlowObject) {
        throw new Error('Flow cannot be retrieved');
      }
      setFlows((fls) => [...fls, fullFlowObject]);
      return MrsApi.addMessage(
        newFlow._id,
        message!.text,
        message!.type,
        message!.from_bot,
        message!.rich_message,
        message!.metadata,
      );
    } else {
      const returnMessageOrError = await MrsApi.updateMessage(
        message._id,
        message!.text,
        message!.type,
        message!.from_bot,
        message!.rich_message,
        message!.metadata,
      );
      const fullFlow = (await MrsApi.getFlow(message.flow)) as Flow;
      setFlows((fls) => {
        return fls.some((flow) => flow._id === message.flow)
          ? fls.map((flow) => (flow._id === message.flow ? fullFlow : flow))
          : fls; // Return the same state without changes
      });
      return returnMessageOrError;
    }
  };

  const deleteNode = async (nodeId: string) => {
    console.log('nodeId', nodeId);
    const node = getNode(nodeId);
    console.log('node', node);
    setNodes((prevNodes) => prevNodes.filter((x) => x.id !== nodeId));
    //Todo delete edges that are connected to this node from database
    if (node && node.data && node.data.message)
      setDesign((prevDesign) => ({
        ...prevDesign, // Keep existing properties
        //TODO remove edges from the design that are attached to this node
        flows: prevDesign.flows.filter((flow) => flow !== node.id), // Remove the specified flow
      }));
    console.log('design', design);
    //TODO update flow in state as well because it is used elsewhere e.g. in edit design dialog first flow
    await MrsApi.deleteFlow(nodeId);
    fitView({ nodes });
    prepareFirstFlowInfo();
  };

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => {
      console.log(changes);
      //console.log("onEdgesChange")
      //console.log(changes)
      setEdges((eds) => applyEdgeChanges(changes, eds));
      console.log('design', design);

      // Loop through changes to determine which API method to call
      changes.forEach(async (change) => {
        if (change.type == 'remove') {
          //console.log("remove")
          await MrsApi.deleteEdge(change.id);
          prepareFirstFlowInfo();
        }
      });
    },
    [setEdges],
  );

  const deleteEdge = async (edgeId: string) => {
    setEdges((eds) => eds.filter((edge) => edge.id !== edgeId));
    console.log(`Edge deleted: ${edgeId}`);
    await MrsApi.deleteEdge(edgeId);
    prepareFirstFlowInfo();
  };

  const getEdgeStyle = (edge, nodes) => {
    const sourceNodeExists = nodes.some((node) => node.id === edge.source);
    const targetNodeExists = nodes.some((node) => node.id === edge.target);

    const isConnected = sourceNodeExists && targetNodeExists;

    return {
      stroke: isConnected ? 'green' : 'red',
      strokeWidth: 2,
    };
  };

  const deleteSourceHandleForCarouselCard = async (edgeIds: string[]) => {
    try {
      await MrsApi.deleteEdgesBySourceHandles(designId, edgeIds);
      setTimeout(async () => {
        initDesign();
      }, 1000);
    } catch (error) {
      console.error('Error deleting edges:', error);
    }
  };

  const updatedNodes = nodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      updateNode: updateNodeData,
      deleteNode: deleteNode,
      addMessage: addMessage,
      duplicateNode: duplicateNode,
      deleteEdge: deleteEdge,
      edges: edges,
      deleteSourceHandleForCarouselCard: deleteSourceHandleForCarouselCard,
    },
  }));

  const emitKey = (key: string) => {
    mainEventEmitter.emit('key_' + key);
  };
  const toggleSettingsShown = () => {
    setSettingsShown(!settingsShown);
  };
  const onDesignSubmit = async () => {
    toggleSettingsShown();
    // await loadFromCloud();
  };
  const edit_callback = async (design: Design) => {
    if (design) {
      await MrsApi.updateDesign(
        design._id,
        design.name,
        design.bot_name,
        design.bot_profile_picture,
        design.bot_description,
        design.first_flow,
      );
      setDesign(design);
    }
  };

  return (
    <>
      <div className="flex flex-col min-h-screen   w-full bg-gray-100 ">
        <div className="h-[100vh] w-full border rounded-lg shadow-lg">
          <ReactFlow
            className="p-0"
            nodes={updatedNodes}
            edges={edges.map((e) => ({ ...e, type: 'chevron' }))}
            snapToGrid={true}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            fitView={true}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes as EdgeTypes}
            onConnect={onConnect}
            // onNodeDragStart={onNodeDragStart}
            onNodeDragStop={onNodeDragStop}
            // onEdgeClick={onEdgeClick}
            // onMove={handleMove}
            minZoom={0.15}
            proOptions={{ hideAttribution: true }}
          >
            <MiniMap />
            <Controls />
            <Background
              bgColor={'#ffffff'}
              variant={BackgroundVariant.Dots}
              gap={16}
              size={1}
              color="#888"
            />
          </ReactFlow>
          <Panel position="top-left">
            <StudioHeader design={design} edit_callback={edit_callback} user={user} flows={flows} />
          </Panel>
          {/*<DesignSettingsModal shown={settingsShown} design={design} flows={flows} toggleShown={toggleSettingsShown} onSubmit={onDesignSubmit}/>*/}
        </div>

        <footer className=" absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-white  rounded-lg">
          <NodeControl addNode={addNode} />
        </footer>
      </div>
    </>
  );
};

export default FlowBuilder;

export async function loader({ params }: { params: any }) {
  const loggedIn = MrsApi.isAuth();
  if (!loggedIn) {
    console.log('User is not logged in');
    return redirect('/');
  }
  return params.id;
}
