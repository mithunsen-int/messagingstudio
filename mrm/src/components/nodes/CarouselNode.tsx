import { Button as Btn, Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Position, useConnection, XYPosition } from '@xyflow/react';
import { useEffect, useRef, useState } from 'react';

import CustomLine from '@/components/CustomLine.tsx';
import ActionCard from '@/components/nodes/ActionCard.tsx';
import SpinLoader from '@/components/SpinLoader.tsx';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Textarea } from '@/components/ui/textarea.tsx';
import { HandleWithHover } from '@/nodetypes/HandleWithHover.tsx';
import { MrsApi } from '@/utils/MrsApi.ts';
import {
  baseTargetConnectedStyle,
  baseTargetStyle,
  Message,
  Suggestion,
  UploadedImage,
} from '@/utils/types.tsx';
import axios from 'axios';
import {
  CopyIcon,
  Delete,
  Ellipsis,
  FrameIcon,
  Play,
  PlusIcon,
  RefreshCcw,
  Save,
  Upload,
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Badge } from '../ui/badge';

const CarouselNode = (props) => {
  const isConnectable: boolean = true;
  const [hoverStates, setHoverStates] = useState<boolean[]>([]);
  const { id, data, positionAbsoluteX, positionAbsoluteY } = props;
  const position: XYPosition = { x: positionAbsoluteX, y: positionAbsoluteY };
  const [message, setMessage] = useState<Message>(data.message);
  const [saving, setSaving] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>(
    data?.message?.rich_message?.suggestions || [],
  ); // State to manage additional cards
  const [cardSuggestions, setCardSuggestions] = useState<Suggestion[]>(
    data?.message?.rich_message?.suggestions || [],
  ); // State to manage additional cards
  const [loading, setLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  let counter = -1;
  const [isConnected, setIsConnected] = useState(false);

  const [isPlaying, setIsPlaying] = useState({}); // Object to track play state per video
  const videoRefs = useRef({}); // Object to store refs for each video

  const connection = useConnection();
  const isTarget = connection.inProgress && connection.fromNode.id !== id;

  const togglePlayPause = (e, index) => {
    e.stopPropagation(); // Stop event from bubbling up

    if (videoRefs.current[index]) {
      if (isPlaying[index]) {
        videoRefs.current[index].pause();
      } else {
        videoRefs.current[index].play();
      }
      setIsPlaying((prev) => ({ ...prev, [index]: !prev[index] })); // Toggle only for this video
    }
  };

  useEffect(() => {
    console.log('dataMessage', data.message.rich_message.cards);
  }, [data.message]);

  useEffect(() => {
    if (!message) {
      return;
    }
    setSaving(true);
    const timer = setTimeout(() => {
      if (message && message.flow) {
        data.addMessage(message, position);
      }
      data.updateNode(id, message, position);
      setSaving(false);
      console.log('Message!', message);
    }, 2000);

    return () => clearTimeout(timer); // Cleanup to prevent multiple requests
  }, [message]);

  const handleSuggestion = (suggestion: Suggestion, index: number = 0, cardIndex: number) => {
    setMessage((prevMessage) => {
      if (!prevMessage?.rich_message?.cards || !prevMessage.rich_message.cards[cardIndex]) {
        console.log('Card not found');
        return prevMessage;
      }

      // Clone the existing cards
      const newCards = [...prevMessage.rich_message.cards];

      // Get the specific card and its suggestions
      const card = { ...newCards[cardIndex] };
      const cardSuggestions = [...(card.suggestions || [])];

      // Update the suggestion at the given index
      if (!suggestion) {
        console.log('removing suggestion', cardSuggestions);
        if (cardSuggestions[index].edge_id) {
          console.log('delete edge fromm card suggestion', cardSuggestions[index].edge_id);
          data.deleteEdge(cardSuggestions[index].edge_id);
        }
        cardSuggestions.splice(index, 1);
      } else {
        cardSuggestions[index] = suggestion;
      }

      // Update the card with new suggestions
      card.suggestions = cardSuggestions;
      newCards[cardIndex] = card;

      // Return the updated message
      return {
        ...prevMessage,
        rich_message: {
          ...prevMessage.rich_message,
          cards: newCards,
        },
      };
    });
  };

  const removeSuggestion = (index: number) => {
    const suggestion = suggestions[index];
    console.log('removeSuggestion', suggestions, message);
    setMessage((prevMessage) => ({
      ...prevMessage,
      rich_message: {
        ...prevMessage.rich_message,
        suggestions: prevMessage.rich_message.suggestions.filter((_, i) => i !== index),
      },
    }));
    setSuggestions((prevSuggestions) => prevSuggestions.filter((_, i) => i !== index));

    if (suggestion.edge_id) {
      console.log('delete edge', suggestion.edge_id);
      data.deleteEdge(suggestion.edge_id);
    }
  };

  const addCardSuggestion = (e, cardIndex, newSuggestion) => {
    e.preventDefault();
    setMessage((prevMessage) => ({
      ...prevMessage,
      rich_message: {
        ...prevMessage.rich_message,
        cards: prevMessage.rich_message?.cards?.map((card, index) =>
          index === cardIndex
            ? {
                ...card,
                suggestions: [...(card.suggestions || []), newSuggestion],
              }
            : card,
        ),
      },
    }));
  };

  const addSuggestion = (suggestion) => {
    setSuggestions([...suggestions, suggestion]);
  };

  const deleteSourceHandles = (cardIndex: number) => {
    if (message.rich_message.cards.length > 0) {
      const sourceHandlesToBeDeleted = [];
      message.rich_message.cards[cardIndex].suggestions.forEach((suggestions) => {
        sourceHandlesToBeDeleted.push(`card_${suggestions.id}_left`);
        sourceHandlesToBeDeleted.push(`card_${suggestions.id}_right`);
      });
      data.deleteSourceHandleForCarouselCard(sourceHandlesToBeDeleted);
    }
  };

  const deleteNodeHandler = (index: number) => {
    if (message.rich_message?.cards?.length == 2) {
      data.deleteNode(id);
      return;
    }
    if (index > 0 || message.rich_message?.cards?.length > 1) {
      deleteSourceHandles(index);
      removeCard(index);
      return;
    }
    data.deleteNode(id);
  };
  const duplicateNodeHandler = () => {
    data.duplicateNode(id);
  };

  async function uploadImageDisplay(e, index: number, uploadRefs, type) {
    e.preventDefault();

    try {
      const fileInput = uploadRefs.current[index];
      if (fileInput && fileInput.files?.length) {
        setLoading(true);
        const uploadedFile = fileInput.files[0];
        const formData = new FormData();
        formData.append('file', uploadedFile);

        try {
          const client = axios.create({
            baseURL: MrsApi.baseUrl,
            headers: {
              'Content-Type': 'multipart/form-data',
              Accept: 'application/json, text/plain, */*',
            },
            withCredentials: true, // Enable sending cookies
          });
          const response = await client.post('/upload', formData);
          const uploadedImage: UploadedImage = {
            _id: uuidv4(),
            url: response.data.url,
            created_at: new Date(),
            size: response.data.size,
            user: response.data.user,
            content_type: response.data.content_type,
          };
          console.log('uploadedImage', uploadedImage);
          handleMessage(uploadedImage, type, index);

          fileInput.value = '';
        } catch (error) {
          console.error('Error uploading file:', error);
          // setError('Error uploading file. Please try again.');
        } finally {
          // setUploading(false);
          setLoading(false);
        }
      }
    } catch (error) {
      console.log(error);
      //setLogoUrl(DefaultImage);
    }
  }

  const fileUploadRefs = useRef<Array<HTMLInputElement | null>>([]);
  const thumbnailUploadRefs = useRef<Array<HTMLInputElement | null>>([]);

  function handleImageUpload(e, index, uploadRef) {
    e.preventDefault();
    uploadRef.current[index]!.click();
  }
  function handleImageDelete(e, index, uploadRef, type) {
    if (type === 'video') {
      handleMessage(null, 'image', index);
      handleMessage(null, 'thumbnail', index);
    } else {
      handleMessage(null, type, index);
    }
  }

  const handleMessage = (data, type, index) => {
    setMessage((prevMessage) => ({
      ...prevMessage,
      rich_message: {
        ...prevMessage.rich_message,
        cards:
          prevMessage.rich_message?.cards?.map((card, i) =>
            i === index ? { ...card, [type]: data } : card,
          ) || [],
      },
    }));
  };

  const handleCarouselCard = (e, index) => {
    if (e.target.id == 'title') {
      handleMessage(e.target.value, 'title', index);
    }
    if (e.target.id == 'description') {
      handleMessage(e.target.value, 'description', index);
    }
  };

  // const addCard = (index1: number) => {
  //     console.log(index1, message.rich_message.cards.slice(0, index1 + 1), message.rich_message.cards.slice(index1 + 1));
  //     setMessage((prevMessage) => ({
  //         ...prevMessage,
  //         rich_message: {
  //             ...prevMessage.rich_message,
  //             cards: [
  //                 ...(prevMessage.rich_message?.cards?.slice(0, index1 +1) || []), // Keep items before index
  //                 {
  //                     title: "",
  //                     description: "",
  //                     height: "MEDIUM_HEIGHT",
  //                     width: "MEDIUM_WIDTH",
  //                     orientation: "VERTICAL",
  //                     suggestions: []
  //                 }, // Insert new card after index
  //                 ...(prevMessage.rich_message?.cards?.slice(index1 + 1) || []) // Append remaining items
  //             ],
  //         },
  //     }));
  // }
  const addCard = (index) => {
    setMessage((prevMessage) => {
      const cards = prevMessage.rich_message?.cards || [];
      return {
        ...prevMessage,
        rich_message: {
          ...prevMessage.rich_message,
          cards: [
            ...cards.slice(0, index + 1), // Keep cards before the index
            {
              title: '',
              description: '',
              height: 'MEDIUM_HEIGHT',
              width: 'MEDIUM_WIDTH',
              orientation: 'VERTICAL',
              suggestions: [],
            },
            ...cards.slice(index + 1), // Keep cards after the index
          ],
        },
      };
    });
  };

  // const addCard = ()=>{
  //     setMessage((prevMessage) => ({
  //         ...prevMessage,
  //         rich_message: {
  //             ...prevMessage.rich_message,
  //             cards: [
  //                 ...(prevMessage.rich_message?.cards || []), // Preserve existing cards
  //                 {
  //                     title: "",
  //                     description: "",
  //                     height: "MEDIUM_HEIGHT",
  //                     width: "MEDIUM_WIDTH",
  //                     orientation: "VERTICAL",
  //                     suggestions: []
  //                 },
  //             ],
  //         },
  //     }));
  // }

  const removeCard = (index: number) => {
    setMessage((prevMessage) => ({
      ...prevMessage,
      rich_message: {
        ...prevMessage.rich_message,
        cards: prevMessage.rich_message.cards.filter((_, i) => i !== index),
      },
    }));
  };

  /**
   * Renders an invisible target handle for the node.
   * This handle is used for drop-anywhere connections.
   * @returns JSX.Element
   */
  const invisibleTargetHandleRenderer = () => {
    const cstyle = {
      width: '100%',
      height: '100%',
      left: 0,
      top: 0,
      opacity: 0, // invisible but active
      pointerEvents: 'all',
      position: 'absolute',
      zIndex: 1,
    };

    return (
      <>
        {isTarget ? (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            <HandleWithHover
              type="target"
              position={Position.Top}
              id={`target-1`}
              cstyle={cstyle as React.CSSProperties}
              isConnectable={true} // Ensure this is passed
              tooltip="Target Connection"
            />
          </div>
        ) : null}
      </>
    );
  };

  return (
    <>
      {invisibleTargetHandleRenderer()}

      <HandleWithHover
        type="target"
        position={Position.Top}
        id={`target-1`}
        cstyle={
          data.edges.filter((x) => x.target === id)[0] ? baseTargetConnectedStyle : baseTargetStyle
        }
        isConnectable={true} // Ensure this is passed
        tooltip="Target Connection"
      />

      <HandleWithHover
        type="source"
        position={Position.Left}
        id="default_0"
        cstyle={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          border: '1px solid black',
          background: 'black',
          left: -9,
          top: 260,
          opacity:
            data.edges.some((x) => x.source === id && x.sourceHandle === 'default_0') ||
            (!data.edges.some((x) => x.source === id && x.sourceHandle === 'default_1') &&
              !data.edges.some((x) => x.source === id && x.sourceHandle === 'default_0'))
              ? 1
              : 0, // Optional visual cue
          pointerEvents: data.edges.some((x) => x.source === id && x.sourceHandle === 'default_0')
            ? 'auto'
            : 'none', // Prevents interaction if you want
        }}
        tooltip="Card FollowUp"
      />

      <HandleWithHover
        type="source"
        position={Position.Right}
        id="default_1"
        cstyle={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          border: '1px solid black',
          background: 'black',
          right: -9,
          top: 260,
          opacity:
            data.edges.some((x) => x.source === id && x.sourceHandle === 'default_1') ||
            (!data.edges.some((x) => x.source === id && x.sourceHandle === 'default_1') &&
              !data.edges.some((x) => x.source === id && x.sourceHandle === 'default_0'))
              ? 1
              : 0, // Optional visual cue
          pointerEvents: data.edges.some((x) => x.source === id && x.sourceHandle === 'default_1')
            ? 'auto'
            : 'none', // Prevents interaction if you want
        }}
        tooltip="Card FollowUp"
      />

      <div className="flex flex-row gap-x-8 w-full bg-transparent  border-top-1 border-black ">
        {message.rich_message.cards?.map((card, index) => (
          <div key={index}>
            <Card className="relative shadow-none border-none">
              {props.type == 'carousel' &&
                index >= 0 &&
                index < message.rich_message.cards.length - 1 && (
                  <div className="absolute border-t-2 border-b-2  bottom-0 top-3  left-full w-[33px]  border-['#D4D4D8'] h-[440px] bg-white"></div>
                )}

              <Card className="shadow-none border-none w-[350px]  rounded-b-none pr-0">
                <div className="pt-4 pb-4">
                  {props.type == 'carousel' && message.rich_message?.cards?.length < 10 && (
                    <div className="absolute mt-20 ml-[329px]" onClick={() => addCard(index)}>
                      <div
                        className="w-[74px] h-[34px] px-[13px] py-[7px] origin-top-left -rotate-90 bg-white rounded-md shadow-[0px_2px_4px_0px_rgba(30,41,59,0.25)] border
                                border-black justify-end items-center gap-2.5 inline-flex"
                      >
                        <div className="text-black text-sm font-medium font-['Inter'] leading-tight cursor-pointer">
                          + Card
                        </div>
                      </div>
                    </div>
                  )}

                  <CardHeader>
                    <CardTitle className="text-left text-black text-sm font-medium font-['Inter'] leading-tight">
                      <div className="grid grid-flow-row grid-cols-[32px_58px_140px_48px_35px] ">
                        <div className="row-start-1 col-start-1 pt-0">
                          <FrameIcon />
                        </div>
                        <div className="row-start-1 col-start-2 content-center">
                          <span>Bot says</span>
                        </div>
                        <div className="row-start-1 col-start-3">
                          {props?.firstFlow === id ? (
                            <Badge className="rounded-full">Flow Start</Badge>
                          ) : null}
                        </div>
                        <div className="row-start-1 col-start-4 end-0 text-slate-900 text-sm font-medium leading-tight content-center">
                          {index + 1}/{message.rich_message.cards.length}
                        </div>
                        <div className="row-start-1  col-start-5 right-0 content-end -mr-12">
                          {/*<Ellipsis className="w-50" onClick={deleteNodeHandler}/>*/}
                          <Dialog>
                            <DialogTrigger asChild>
                              <Ellipsis className="w-5 h-5 relative overflow-hidden text-gray-400" />
                            </DialogTrigger>

                            <DialogContent className="gap-3 p-3 w-[384px]">
                              <DialogHeader>
                                <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                                  Edit Step
                                </DialogTitle>
                                <DialogDescription className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                                  Want to delete or duplicate this step? Here you can. Caution
                                  though... this is irreversible
                                </DialogDescription>
                              </DialogHeader>
                              <CustomLine />

                              <DialogClose asChild>
                                <div className="flex flex-col space-y-2">
                                  <Btn
                                    type="submit"
                                    variant="default"
                                    size="sm"
                                    className="text-white text-sm font-medium  leading-normal py-[20px]"
                                    onClick={duplicateNodeHandler}
                                  >
                                    <CopyIcon /> Duplicate Step
                                  </Btn>
                                  <Btn
                                    type="submit"
                                    variant="destructive"
                                    size="sm"
                                    className="text-white text-sm font-medium  leading-normal py-[20px]"
                                    onClick={() => deleteNodeHandler(index)}
                                  >
                                    <Save /> Delete Step
                                  </Btn>
                                </div>
                              </DialogClose>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </CardTitle>
                  </CardHeader>

                  <CardContent>
                    <div className="flex items-center space-x-2">
                      <div className="w-full text-slate-900 text-sm font-medium font-['Inter'] leading-tight m-auto block">
                        <form id="uploadImageForm" encType="multipart/form-data">
                          <div className="text-center m-auto  flex items-center justify-center w-full ">
                            <div className="relative w-full it">
                              {card.image && card.image.content_type.indexOf('image') >= 0 && (
                                <img
                                  src={card.image.url}
                                  className="w-full h-[150px] object-cover rounded-t-[5px]"
                                />
                              )}
                              {card.image && card.image.content_type.indexOf('video') >= 0 && (
                                <div>
                                  {
                                    <div
                                      className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center z-10"
                                      onClick={(e) => togglePlayPause(e, index)} // Toggle play/pause when clicked
                                    >
                                      {/* Show the gradient + blur ONLY when video is paused */}
                                      {!isPlaying[index] && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-white/20 backdrop-blur-sm rounded-t-[5px] transition-opacity duration-300 pointer-events-none"></div>
                                      )}
                                      {!isPlaying[index] && (
                                        <Button
                                          className="relative z-20 [&_svg]:size-auto w-9 h-9 p-0 bg-black text-white rounded-xl opacity-80 hover:opacity-100 transition duration-200"
                                          variant="ghost"
                                          type="button"
                                        >
                                          <Play className="!w-[18px] !h-[18px] stroke-[2.5]" />{' '}
                                          {/* Replace with your play icon */}
                                        </Button>
                                      )}
                                    </div>
                                  }

                                  <video
                                    ref={(el) => (videoRefs.current[index] = el)}
                                    loop
                                    muted
                                    className="w-full h-[150px] object-cover rounded-t-[5px]"
                                  >
                                    <source src={card.image.url} type={card.image.content_type} />
                                    Your browser does not support the video tag.
                                  </video>
                                </div>
                              )}
                              {!card.image && (
                                <div className="w-full h-[150px] object-cover flex items-center justify-center">
                                  <Btn
                                    type="submit"
                                    variant="ghost"
                                    onClick={(e) => handleImageUpload(e, index, fileUploadRefs)}
                                    className="[&_svg]:size-auto  flex items-center justify-center h-[50px] w-[50px] rounded-xl p-0"
                                    // style={{ padding: 0 }}
                                  >
                                    <Upload className="!w-8 !h-8" />
                                  </Btn>
                                </div>
                              )}
                            </div>
                          </div>
                          {card.image && card.image.content_type.indexOf('image') >= 0 && (
                            <div className="w-full flex items-center justify-between mb-3 px-2 py-1 bg-gray-50 rounded-b-xl ">
                              {/* Left Text */}
                              <span className="text-sm text-slate-400">Image</span>

                              {/* Right Icons */}
                              <div className="flex space-x-2">
                                {/* Replace with your actual icon components */}

                                <Btn
                                  type="button"
                                  variant="ghost"
                                  onClick={(e) => handleImageUpload(e, index, fileUploadRefs)}
                                  className="flex items-center justify-center w-[20px] h-[20px] p-0"
                                  // style={{ padding: 0 }}
                                >
                                  <RefreshCcw className=" text-slate-400" />
                                </Btn>
                                <Btn
                                  type="button"
                                  variant="ghost"
                                  onClick={(e) =>
                                    handleImageDelete(e, index, fileUploadRefs, 'image')
                                  }
                                  className="flex items-center justify-center w-[20px] h-[20px] p-0"
                                  // style={{ padding: 0 }}
                                >
                                  <Delete className=" text-slate-400" />
                                </Btn>
                              </div>
                            </div>
                          )}
                          {card.image && card.image.content_type.indexOf('video') >= 0 && (
                            <div className="w-full flex items-center justify-between mb-3 px-2 py-1 bg-gray-50 rounded-b-xl ">
                              {/* Left Text */}
                              <span className="text-sm text-slate-400 ">Video</span>

                              {/* Right Icons */}
                              <div className="flex space-x-2">
                                {/* Replace with your actual icon components */}
                                <Btn
                                  type="button"
                                  variant="ghost"
                                  onClick={(e) => handleImageUpload(e, index, fileUploadRefs)}
                                  className="flex items-center justify-center w-[20px] h-[20px] p-0"
                                  // style={{ padding: 0 }}
                                >
                                  <RefreshCcw className=" text-slate-400" />
                                </Btn>
                                <Btn
                                  type="button"
                                  variant="ghost"
                                  onClick={(e) =>
                                    handleImageDelete(e, index, fileUploadRefs, 'video')
                                  }
                                  // onClick={(e)=> handleImageUpload(e,index,fileUploadRefs)}
                                  className="flex items-center justify-center w-[20px] h-[20px] p-0"
                                  // style={{ padding: 0 }}
                                >
                                  <Delete className=" text-slate-400" />
                                </Btn>
                              </div>
                            </div>
                          )}
                          <div className="  text-center m-auto flex items-center justify-center w-full ">
                            <div className="w-full">
                              {card.thumbnail && (
                                <img
                                  src={card.thumbnail.url}
                                  className="w-full h-[150px] object-cover rounded-t-[5px]"
                                />
                              )}
                              {!card.thumbnail &&
                                card.image &&
                                card.image.content_type.indexOf('video') >= 0 && (
                                  <Btn
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) =>
                                      handleImageUpload(e, index, thumbnailUploadRefs)
                                    }
                                    className="w-full  text-sm font-medium  leading-normal py-[20px] border-1 border-black"
                                  >
                                    <Upload className="w-[50px] h-[50px]" /> Set Thumbnail
                                  </Btn>
                                )}
                              {card.thumbnail && (
                                <div className="w-full flex items-center justify-between mb-3 px-2 py-1 bg-gray-50 rounded-b-xl ">
                                  {/* Left Text */}
                                  <span className="text-sm text-slate-400">Thumbnail</span>

                                  {/* Right Icons */}
                                  <div className="flex space-x-2">
                                    {/* Replace with your actual icon components */}
                                    <Btn
                                      type="button"
                                      variant="ghost"
                                      onClick={(e) =>
                                        handleImageUpload(e, index, thumbnailUploadRefs)
                                      }
                                      // onClick={(e) => handleImageUpload(e, index, fileUploadRefs)}
                                      className="flex items-center justify-center w-[20px] h-[20px] p-0"
                                      // style={{ padding: 0 }}
                                    >
                                      <RefreshCcw className=" text-slate-400" />
                                    </Btn>
                                    <Btn
                                      type="button"
                                      variant="ghost"
                                      onClick={(e) =>
                                        handleImageDelete(e, index, fileUploadRefs, 'thumbnail')
                                      }
                                      className="flex items-center justify-center w-[20px] h-[20px] p-0"
                                      // style={{ padding: 0 }}
                                    >
                                      <Delete className=" text-slate-400" />
                                    </Btn>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                          <input
                            type="file"
                            id={`file-${index}`}
                            accept="image/png, image/jpeg, image/svg+xml, video/mp4"
                            ref={(el) => (fileUploadRefs.current[index] = el)}
                            onChange={(e) => uploadImageDisplay(e, index, fileUploadRefs, 'image')}
                            hidden
                          />
                          <input
                            type="file"
                            id={`thumbnail-${index}`}
                            accept="image/png, image/jpeg, image/svg+xml"
                            ref={(el) => (thumbnailUploadRefs.current[index] = el)}
                            onChange={(e) =>
                              uploadImageDisplay(e, index, thumbnailUploadRefs, 'thumbnail')
                            }
                            hidden
                          />
                        </form>
                        <SpinLoader isLoading={loading} />
                        {/*<FileUploader onUpload={fileUploadedHandler} />*/}
                      </div>
                    </div>
                    <CustomLine />

                    <div className="flex items-center space-x-2">
                      <div className=" flex-1 ">
                        <div className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">
                          Title
                        </div>
                        <Input
                          className="border border-slate-300 text-sm font-normal w-full leading-tight"
                          id="title"
                          placeholder="Title your card here..."
                          value={card?.title || ''}
                          onChange={(e) => handleCarouselCard(e, index)}
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="flex-1">
                        <div className="text-black text-sm font-medium leading-[14px] pt-3 pb-1.5">
                          Description
                        </div>
                        <Textarea
                          rows={3}
                          className=" text-sm font-normal leading-tight"
                          id="description"
                          placeholder="Describe your card here..."
                          value={card?.description || ''}
                          onChange={(e) => handleCarouselCard(e, index)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>

              {message.rich_message &&
                message.rich_message.cards &&
                message.rich_message.cards[index].suggestions &&
                message.rich_message.cards[index].suggestions.map(
                  (suggestion, indexCardSuggestion) => {
                    counter++;
                    return (
                      <ActionCard
                        key={`card_${suggestion.id}`}
                        suggestion={suggestion}
                        handleSuggestion={handleSuggestion}
                        suggestionsIndex={indexCardSuggestion}
                        cardIndex={index}
                        edgeHandler={{ label: `card_${suggestion.id}` }}
                        edges={data.edges}
                      />
                    );
                  },
                )}

              <CardFooter className="pb-0 pt-0 pl-0 pr-0">
                <Button
                  variant="secondary"
                  className="w-[350px] h-10 rounded-t-none rounded-bl-[10px] rounded-br-[10px] border border-zinc-300 bg-zinc-100 text-gray-500 text-sm font-medium font-['Inter'] leading-tight"
                  onClick={(e) =>
                    addCardSuggestion(e, index, { id: uuidv4(), type: '', text: '', type_meta: {} })
                  }
                >
                  <PlusIcon />
                  Add action
                </Button>
              </CardFooter>
            </Card>
          </div>
        ))}
      </div>

      {/*{calculateSuggestionCards}*/}
      {}
    </>
  );
};

export default CarouselNode;
