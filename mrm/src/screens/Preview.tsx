import { MrsApi } from '@/utils/MrsApi';
import 'bootstrap/dist/css/bootstrap.min.css';

import { ChoicePicker } from '@/components/ChoicePicker';
import { MessageComponent } from '@/components/MessageComponent';
import { BEdge, Design, Flow, Message, Suggestion } from '@/utils/types';
import { PauseIcon, PlayIcon, Repeat, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { redirect, useLoaderData, useLocation } from 'react-router-dom';
import './Preview.scss';

type dataResponse = {
  design: Design;
  edges: BEdge[];
};

type PreviewProps = {
  designId: string;
  onRefresh?: () => void;
  onClose?: () => void;
  togglePlay?: () => void;
  isPlaying?: boolean;
};

export default function Preview(props: PreviewProps | null) {
  const d_old = useLoaderData() as dataResponse;
  const [displayedMessages, setDisplayedMessages] = useState<Message[]>([]);
  const [firstFlow, setFirstFlow] = useState<Flow>();
  const [playing, setPlaying] = useState<boolean>(true);
  const [choices, setChoices] = useState<BEdge[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<string | undefined>(undefined);
  const [selectedChoiceLabel, setSelectedChoiceLabel] = useState<string | undefined>(undefined);
  const [speed, setSpeed] = useState<number>(1);
  const chatScrollContainer = useRef<HTMLDivElement>();
  const [chatScrollScrollable, setChatScrollScrollable] = useState<boolean>(false);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const autoplay = searchParams.get('autoplay');

  const [d, setd] = useState({} as dataResponse);

  console.log('------>', d_old);

  const loadData = async () => {
    try {
      if (!props.designId) {
        setd(d_old);
        return;
      }
      const response = await loader({ params: { id: props.designId } });
      setd(response as dataResponse);
    } catch (error) {
      console.log('Error....: ', error);
    }
  };
  useEffect(() => {
    loadData();
  }, []);

  const devices = {
    'Samsung Galaxy S10': { width: 360, height: 760 },
    'iPhone X': { width: 375, height: 812 },
    'Pixel 5': { width: 393, height: 851 },
  };

  const [selectedDevice, setSelectedDevice] = useState('Samsung Galaxy S10');
  const { width, height } = devices[selectedDevice];

  const downloadMessagesFromFlow = async (flow_id: string) => {
    const flow = (await MrsApi.getFlow(flow_id)) as any as Flow;
    const flowmessage = (await MrsApi.getMessage(flow.messages[0])) as any as Message;
    //check if displayedMessages already contains this message
    if (displayedMessages.find((m) => m._id === flowmessage._id)) return;
    setDisplayedMessages([...displayedMessages, flowmessage]);
    setFirstFlow(flow);
  };

  const downloadFirstMessageFromFlow = async () => {
    let defaultStartingPoint = d.design.flows[0];
    if (d.design.first_flow) {
      for (let i = 0; i < d.design.flows.length; i++) {
        if (d.design.flows[i] == d.design.first_flow) {
          defaultStartingPoint = d.design.flows[i];
        }
      }
    }
    await downloadMessagesFromFlow(defaultStartingPoint);
  };

  const smoothScrollToBottom = (element: any) => {
    element.current.scrollTo({
      top: element.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  const showNextMessage = async (mess: Message[]) => {
    if (!playing) return;
    if (mess.length === 0) return;
    if (!playing) return;
    if (mess.length === 0) return;
    const currentFlowId = mess[mess.length - 1].flow;
    if (!currentFlowId) return;
    const currentFlow = (await MrsApi.getFlow(currentFlowId)) as any as Flow;
    //loop through edges to find the ones with the current flow as source
    const nextEdges = d.edges.filter((e) => e.source === currentFlow._id);
    if (!nextEdges) return;
    if (nextEdges.length === 0) return;
    if (nextEdges.length == 1 && nextEdges[0].label.trim().length === 0) {
      await new Promise((r) => setTimeout(r, 2000 * speed));
      const nextFlow = (await MrsApi.getFlow(nextEdges[0].target)) as any as Flow;
      const nextMessage = (await MrsApi.getMessage(nextFlow.messages[0])) as any as Message;
      // console.log(nextMessage)
      setDisplayedMessages([...mess, nextMessage]);
      setTimeout(() => {
        smoothScrollToBottom(chatScrollContainer);
      }, 200);
    }
    if (nextEdges.length >= 1) {
      if (!selectedChoice) {
        //loop throught the edges and remove the ones that do not have "suggestion_" in the sourceHandle
        const explicitChoices = nextEdges.filter((e) => e.sourceHandle.includes('suggestion_'));
        setChoices(explicitChoices);
      } else {
        for (let i = 0; i < nextEdges.length; i++) {
          if (nextEdges[i]._id === selectedChoice) {
            const ghostMessage = createGhostMessage();
            setDisplayedMessages([...mess, ghostMessage]);
            setTimeout(() => {
              smoothScrollToBottom(chatScrollContainer);
            }, 200);
            const nextFlow = (await MrsApi.getFlow(nextEdges[i].target)) as any as Flow;
            const nextMessage = (await MrsApi.getMessage(nextFlow.messages[0])) as any as Message;
            setSelectedChoice(undefined);
            await new Promise((r) => setTimeout(r, 2000 * speed));
            setDisplayedMessages([...mess, ghostMessage, nextMessage]);
            setTimeout(() => {
              chatScrollContainer.current?.scrollTo(0, chatScrollContainer.current?.scrollHeight);
            }, 100);
          }
        }
      }
    }
    setTimeout(() => {
      chatScrollContainer.current?.scrollTo(0, chatScrollContainer.current?.scrollHeight);
    }, 100);
  };

  const choiceCallback = (choice_id: string, choice_label: string) => {
    setSelectedChoiceLabel(choice_label);
    //addGhostMessage();
    setSelectedChoice(choice_id);
    setChoices([]);
  };

  const carouselSuggestionCallback = (suggestion: Suggestion) => {
    if (suggestion.edge_id) {
      choiceCallback(suggestion.edge_id!, suggestion.text);
    }
    if (
      suggestion.type &&
      suggestion.type == 'urlAction' &&
      suggestion.type_meta &&
      suggestion.type_meta['url']
    ) {
      window.open(suggestion.type_meta['url'], '_blank');
    }
  };

  const togglePlay = () => {
    setPlaying(!playing);
  };

  const handleReplay = () => {
    window.location.reload();
  };

  const notificationNextStep = (event) => {
    const elementsHide = Array.from(
      document.getElementsByClassName('notification-preview-container-new'),
    );
    const closeButtonColor = Array.from(parent.document.getElementsByClassName('preview'));

    closeButtonColor.map((element) => {
      element.classList.add('black');
    });
    elementsHide.map((element) => {
      element.classList.add('hide');
    });
    const elementsShow = Array.from(document.getElementsByClassName('preview-container'));
    elementsShow.map((element) => {
      element.classList.remove('hide');
    });
    setTimeout(() => {
      smoothScrollToBottom(chatScrollContainer);
    }, 700);
    //document  querySelector('.first .card-text')?.textContent
  };

  const createGhostMessage = () => {
    //adds a message from the user side with the content of the choice since it's so displayed. not saved on the DB
    const nextMessage = {
      _id: 'ghost' + Math.random().toString(36).substring(7),
      text: selectedChoiceLabel,
      from_bot: false,
    } as Message;
    return nextMessage;
  };

  useEffect(() => {
    setDisplayedMessages([]);
    downloadFirstMessageFromFlow();
  }, [d.design]);

  useEffect(() => {
    // console.log("displayedMessages changed");
    // console.log(displayedMessages);
    showNextMessage(displayedMessages);
  }, [displayedMessages, selectedChoice]);

  useEffect(() => {
    const checkScrollable = () => {
      if (chatScrollContainer.current) {
        // Set true if container is scrollable
        setChatScrollScrollable(
          chatScrollContainer.current.scrollHeight > chatScrollContainer.current.clientHeight,
        );
      }
    };
    checkScrollable(); // Call initially to set
    // To handle resizing or DOM changes, you can add an event listener
    const handleResize = () => {
      checkScrollable();
    };

    window.addEventListener('resize', handleResize);
    const mutationObserver = new MutationObserver(() => checkScrollable());
    if (chatScrollContainer.current) {
      mutationObserver.observe(chatScrollContainer.current, { childList: true, subtree: true });
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      mutationObserver.disconnect();
    };
  }, [d.design]);

  return (
    <>
      {d && (
        <div className="mt-5">
          <Helmet>
            <title>
              {d.design ? d.design.name : ''} Preview - MessagingStudio – RCS Bot Builder
            </title>
          </Helmet>
          <div className={`background ${autoplay == 'true' ? 'nomargin' : ''}`}>
            <div
              className={`notification-preview-container-new ${
                autoplay == 'true' ? 'nomargin' : ''
              } `}
              style={{ width: `${width}px`, height: `${height}px` }}
            >
              {props.designId && (
                <div>
                  <Repeat
                    onClick={props.onRefresh}
                    className="w-[35px] h-[35px] absolute top-3 left-3 p-1 rounded-md bg-neutral-700 text-neutral-300"
                  ></Repeat>
                  {props.isPlaying ? (
                    <PauseIcon
                      onClick={props.togglePlay}
                      className="w-[35px] h-[35px] absolute top-3 ml-[30px] p-1 rounded-md bg-neutral-700 text-neutral-300"
                    />
                  ) : (
                    <PlayIcon
                      onClick={props.togglePlay}
                      className="w-[35px] h-[35px] absolute top-3 ml-[30px] p-1 rounded-md bg-neutral-700 text-neutral-300"
                    />
                  )}
                  <X
                    onClick={props.onClose}
                    className="w-[35px] h-[35px] absolute top-3 right-3 p-1 rounded-md bg-neutral-700 text-neutral-300"
                  ></X>
                </div>
              )}
              <div className={'notification-preview-time-new'}>
                {new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: 'numeric' })}
              </div>
              <div className={'notification-preview-date-new'}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long' }).substring(0, 3) +
                  ' , '}
                {new Date().toLocaleDateString('en-US', { month: 'long' }) + ' '}
                {new Date().toLocaleDateString('en-US', { day: 'numeric' })}
              </div>
              <div className={'notification-preview-inside'} onClick={notificationNextStep}>
                <div className={'notification-image-text'}>
                  <img className="header-image" src={d.design?.bot_profile_picture} />
                </div>
                <div className={'notification-title-text'}>
                  <span className={'bold text-[16px]'}>{d.design ? d.design.name : ''}</span>
                  <br />
                  <span className={'text-[14px]'}>{firstFlow?.name}</span>
                </div>
              </div>
              {/* <div className="flex flex-row bg-white rounded-[15px] w-[85%]">
            <div className={'basis-1/3'}>
              <img className="header-image" src={d.design.bot_profile_picture} />
            </div>
            <div className={'basis-2/3'}>
              <span className={'text-sm bold top-[100px]'}>{d.design ? d.design.name : ''}</span>
              <br />
              <span className={'span0_9'}>{firstFlow?.name}</span>
            </div>
          </div> */}
            </div>
            <div>
              <div className={`preview-container hide  ${autoplay == 'true' ? 'nomargin' : ''} `}>
                <div className="chat-title">{d.design ? d.design.name : ''}</div>
                <div className="header-image-text">
                  <img className="header-image" src={d.design?.bot_profile_picture} />
                  <h6 className="header-text">{d.design ? d.design.bot_description : ''}</h6>
                </div>

                <div className="chat-scroll-container" ref={chatScrollContainer}>
                  {displayedMessages.map((message, index, array) => {
                    let messageClass = '';
                    // Check the position and side of the message to add the proper class
                    if (index === 0 || message.from_bot !== array[index - 1].from_bot) {
                      messageClass = 'first';
                    } else {
                      messageClass = 'middle';
                    }

                    if (
                      index === array.length - 1 ||
                      message.from_bot !== array[index + 1].from_bot
                    ) {
                      messageClass = 'last';
                    }

                    return (
                      <MessageComponent
                        key={message._id}
                        message={message}
                        messageClass={messageClass}
                        bot_profile_picture={d.design?.bot_profile_picture}
                        bot_name={d.design.bot_name}
                        // bot_description={d.design.bot_description}
                        suggestionCallback={carouselSuggestionCallback}
                      />
                    );
                  })}
                  {choices.length > 0 && (
                    <ChoicePicker
                      stackToBottom={!chatScrollScrollable}
                      edges={choices}
                      callback={choiceCallback}
                    />
                  )}
                  <div className="h-[70px]"></div>
                </div>
              </div>
            </div>

            <div className="device-selection-container mt-4 p-3" style={{ width: `${width}px` }}>
              <div>
                <span className="text-white text-sm">Set a preview device:</span>
              </div>
              <div className="mt-2">
                <select
                  value={selectedDevice}
                  onChange={(e) => setSelectedDevice(e.target.value)}
                  className="border p-2 rounded bg-transparent text-white w-full"
                >
                  {Object.keys(devices).map((device) => (
                    <option key={device} value={device}>
                      {device}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export async function loader({ params }: { params: any }) {
  try {
    const design = (await MrsApi.getDesign(params.id)) as any as Design;
    const edges = (await MrsApi.getEdges(params.id)) as any as BEdge[];
    return { design, edges };
  } catch (e) {
    console.log(e);
    return redirect('/asdasdasd');
  }
}
