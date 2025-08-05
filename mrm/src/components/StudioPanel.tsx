// StudioPanel.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Card, Tooltip, OverlayTrigger } from 'react-bootstrap';
import './StudioPanel.scss'
import { Flow, Message, Design } from '@/utils/types';
import { MrsApi } from '@/utils/MrsApi';
import { EventEmitter } from 'events';
import { MessageComponent } from './MessageComponent';
import { MessageEditor } from './MessageEditor';
import {
  RiAddBoxLine,
    RiArrowLeftSLine,
    RiArrowRightSLine,
    RiChatNewLine,
    RiDeleteBack2Fill,
    RiDeleteBackFill,
    RiDeleteBin2Line,
    RiFileCopy2Fill,
    RiFileCopyLine,
    RiFlowChart,
    RiMessage2Fill,
    RiMessageLine
  } from "react-icons/ri";
import { ReactFlowInstance } from '@xyflow/react';

interface StudioPanelProps {
    flowId: string | null;
    designId: string;
    design: Design;
    mainEventEmitter: EventEmitter;
    loadFromCloud: () => void;
    newMessageTap: () => void;
    deleteMessageTap: () => void;
    toggleExpandCallback (e: boolean) : void;
    reactflowinstance: ReactFlowInstance | null;
  }

export const StudioPanel = (props: StudioPanelProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [flow, setFlow] = useState<Flow | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [isFromUser, setIsFromUser] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);

  const toggleExpanded = (e : any) => {
    e.preventDefault();
    const elements1 = Array.from(document.getElementsByClassName("tooltip"));
    setIsExpanded(!isExpanded);
    props.toggleExpandCallback(!isExpanded);
      elements1.map(element=>{
          element.classList.remove('show');
      })
  };

  const addFlow = async () => {
    const newFlow = await MrsApi.addFlow(props.designId);
    props.loadFromCloud();
  }
  useEffect(() => {
    // This function will be executed every time flowId changes.
    if (props.flowId) {
        grabFlow();
      // Place logic here to execute when flowId changes.
      // For example, you might want to fetch new data based on the flowId.
    } else {
        setFlow(null);
        setMessages([]);
        setEditingMessage(null);
    }
  }, [props.flowId]);

  const grabFlow = async () => {
    if (!props.flowId || props.flowId == null) {
        return
    }
    const nflow = await MrsApi.getFlow(props.flowId as string) as any as Flow;
    setFlow(nflow);
    var nmessages = [];
    for (const message of nflow.messages) {
        const nmessage = await MrsApi.getMessage(message) as any as Message;
        nmessages.push(nmessage);
    }
    setMessages(nmessages);
    setEditingMessage(nmessages[0])
    setIsFromUser(nmessages[0].from_bot);
    setNewMessage(nmessages[0].text);
  }
  const handleNewMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    }

  const handleIsFromBotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setIsFromUser(e.target.checked);
  }

  const handleEditMessage = async () => {
      props.loadFromCloud();
      props.mainEventEmitter.emit('editMessage', editingMessage?._id ?? "");
      await grabFlow();
  }
  const handleCloneMessageClick = async () => {
    props.mainEventEmitter.emit('cloneMessage', flow?._id ?? "");
  }
  const handleCloneMessage = async () => {
    setFlow(null);
    await props.loadFromCloud();
  }

const tooltip = (label : string) => (
    <Tooltip id="tooltip">
      {label}
    </Tooltip>
  );

  return (
    <Card className={`studio-panel ${isExpanded ? 'expanded': '' }`}>
      <Card.Header className='panelheader'>
      <OverlayTrigger placement="bottom" overlay={tooltip("Expand/Minimize")}>
          <div className="panelicon" onClick={toggleExpanded}>
          {isExpanded && (
              <RiArrowRightSLine   />
          )}
          {!isExpanded && (
                  <RiArrowLeftSLine />
          )}
          </div>
        </OverlayTrigger>
        <OverlayTrigger placement="bottom" overlay={tooltip("New message")}>
          <div className={`panelicon ${flow == null ? 'active' : ''}`} onClick={props.newMessageTap}>
            <RiChatNewLine />
          </div>
        </OverlayTrigger>
        {flow && (
          <>
          <OverlayTrigger  placement="bottom" overlay={tooltip("Delete message")}>
            <div id={"del"} className={`panelicon`} onClick={props.deleteMessageTap}>
              <RiDeleteBin2Line />
            </div>
          </OverlayTrigger>
          <OverlayTrigger placement="bottom" overlay={tooltip("Duplicate message")}>
            <div className={`panelicon`} onClick={handleCloneMessageClick}>
              <RiFileCopyLine />
            </div>
          </OverlayTrigger>
          </>
        )}
      </Card.Header>
      <Card.Body>
        {/* <p className="label limitwidth">{flow ? `Edit ${flow.name}` : 'Adding new message'}</p> */}
        {flow && (
          <MessageEditor reactflowinstance={props.reactflowinstance} design={props.design} mainEventEmitter={props.mainEventEmitter} designId={props.designId} flowId={flow._id} message={editingMessage} onSubmit={handleEditMessage} onDuplicate={handleCloneMessage} />
        )}
        {!flow && (
          <MessageEditor reactflowinstance={props.reactflowinstance} design={props.design} mainEventEmitter={props.mainEventEmitter} designId={props.designId} flowId={null} message={null} onSubmit={handleEditMessage} onDuplicate={handleCloneMessage} />
        )}

    </Card.Body>
    </Card>
  );
};
