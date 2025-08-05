// MessageEditor.tsx
import React, { useState, useEffect, Ref, useId } from 'react';
import { Card, Button, Form, FormCheck, Dropdown, Toast, Row, Col } from 'react-bootstrap';
import './MessageEditor.scss'
import { Flow, Message, Design, CarouselCard, RichMessage, Suggestion, UploadedImage } from '@/utils/types';
import { MetadataUtils, MetadataSpecs } from '@/utils/MetadataUtils';
import { MrsApi } from '@/utils/MrsApi';
import { EventEmitter } from 'events';
import { FileUploader } from './FileUploader';
import { MessageComponent } from './MessageComponent';
import { CardEditor } from './CardEditor';
import { AddRemoveButtons } from './AddRemoveButtons';
import { ValidatedFormControl } from './ValidatedFormControl';
import { SuggestionEditor } from './SuggestionEditor';
import { ReactFlowInstance, XYPosition } from '@xyflow/react';
import { RiQuestionFill } from 'react-icons/ri';
import { TextUtils } from '@/utils/TextUtils';

interface MessageEditorProps {
  designId: string;
  design: Design;
  flowId: string | null;
  message: Message | null;
  onSubmit: () => void;
  onDuplicate: () => void;
  mainEventEmitter: EventEmitter;
  reactflowinstance: ReactFlowInstance | null;
}

export const MessageEditor = (props: MessageEditorProps) => {
    // const [text, setText] = useState(props.message ? props.message.text : '');
    // const [type, setType] = useState(props.message ? props.message.type : 'text');
    // const [fromBot, setFromBot] = useState(props.message ? props.message.from_bot : true);
    // const [richmessage, setRichMessage] = useState(props.message ? props.message.rich_message : {});
    // const [suggestionsNumber, setSuggestionsNumber] = useState(2);
    const [message, setMessage] = useState<Message | null>(null);

    //const [suggestions, setSuggestions] = useState<any[]>([]);

    useEffect(() => {
      if (props.message && props.message != null) {
        setMessage(props.message)
      } else {
        var rich_message = {
          cards: [],
          suggestions: []
        } as RichMessage
        var new_mess = {
          text: '',
          type: 'text',
          from_bot: true,
          rich_message: rich_message
        } as Message;
        setMessage(new_mess)
      }
      props.mainEventEmitter.on('cloneMessage', (flow_id) => {
        handleDuplicate(flow_id)
      });
      return () => {
        props.mainEventEmitter.removeAllListeners();
      };
    }, [props.mainEventEmitter]);

    // useEffect(() => {
    //     setMessage(props.message)
    //   }, [props.message]);

    // useEffect(() => {
    //   if (message && message.type !== 'text') {
    //     setMessage(prevMessage => ({
    //       ...prevMessage,
    //       from_bot: true,
    //     }));
    //   }
    // }, [message?.type]);



    const handleDuplicate = async (flow_id : string) => {
      if (flow_id != props.flowId) {
        console.warn("duplicate event called with different flow id!")
        return
      }
      if (!props.message) {
        console.warn("duplicate event called with no message!")
        return
      }
      const existing_flow = await MrsApi.getFlow(props.flowId) as any as Flow;
      const newFlow = await MrsApi.addFlow(props.designId, existing_flow.name, existing_flow.position_x + 100, existing_flow.position_y + 50 ) as any as Flow;
      await MrsApi.addMessage(newFlow._id, props.message?.text, props.message?.type, props.message?.from_bot, props.message?.rich_message);
      props.onDuplicate();
    }

    const isNewMessageValid = () => {
      if (!message) {
        return false;
      }
      if (message.type == 'text' && (!message.text || message.text.length < 2)) {
        return false;
      }
      return true
    }

    const handleSave = async (e: any) => {
        e.preventDefault();
        if (isNewMessageValid() == false) {
          return;
        }
        if (!props.message) {
            // console.log("creating new message")
            var flowId = props.flowId as string;
            if (!flowId) {
                // console.log("Creating new flow")
                if (!props.designId) {
                    throw new Error('Design ID is null');
                }
                //center of the screen in pixels, based on the window size
                const center_x = window.innerWidth / 2;
                const center_y = window.innerHeight / 2;
                //usse the project function to transform pixels into canvas position
                let center : XYPosition = {x: 0, y: 0};
                if (props.reactflowinstance != null) {
                  center = props.reactflowinstance.screenToFlowPosition({x: center_x, y: center_y});
                }
                const newFlow = await MrsApi.addFlow(props.designId, undefined, center.x, center.y ) as any as Flow;
                // console.log(newFlow)
                // console.log("New flow created: " + newFlow._id);
                flowId = newFlow._id;
            }
            if (!flowId)  {
                throw new Error('Flow ID is null');
            }
            await MrsApi.addMessage(flowId, message!.text, message!.type, message!.from_bot, message!.rich_message, message!.metadata);
            props.mainEventEmitter.emit('messageAdded', flowId);
            props.onSubmit();
        } else {
            await MrsApi.updateMessage(props.message._id, message!.text, message!.type, message!.from_bot, message!.rich_message, message!.metadata);
            props.mainEventEmitter.emit('messageEdited', props.flowId);
            props.onSubmit();
        }
    }
    const editSuggestions = (e: any) => {
        e.preventDefault();
    }

    const singleImageUploaded = (image: UploadedImage) => {
      setMessage(prevMessage => {
        if (!prevMessage) {
          return null;
        }

        // update the image field
        const updatedMessage = {
          ...prevMessage,
          rich_message: {
            ...prevMessage.rich_message,
            image: image
          }
        };

        return updatedMessage;
      });
    };

    const handleNewCard = (card: CarouselCard, index: number = 0) => {
      setMessage(prevMessage => {
        if (!prevMessage) {
          return null;
        }

        // clone the current message
        const updatedMessage = { ...prevMessage };

        // ensure rich_message.cards is an array
        if (!updatedMessage.rich_message.cards) {
          updatedMessage.rich_message.cards = [];
        }

        // clone the cards array
        updatedMessage.rich_message.cards = [...updatedMessage.rich_message.cards];

        // update the card at the specified index
        updatedMessage.rich_message.cards[index] = card;

        return updatedMessage;
      });
    };

    const handleChangetype = (type: string) => {
      setMessage(prevMessage => {
        if (!prevMessage) {
          return null;
        }
        var fromBotForced = prevMessage.from_bot;
        if (type != 'text' && prevMessage.from_bot == false) {
          fromBotForced = true;
        }

        return {
          ...prevMessage,
          type: type,
          from_bot: fromBotForced
        };
      });
    }

    const handleNewText = (text: string) => {
      setMessage(prevMessage => {
        if (!prevMessage) {
          return null;
        }

        return {
          ...prevMessage,
          text: text
        };
      });
    }

    const handleKeyDown = (e: any) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault(); // Prevent the default behavior of form submission or other actions

        const cursorPosition = e.target.selectionStart;
        const textBeforeCursor = message?.text.slice(0, cursorPosition);
        const textAfterCursor = message?.text.slice(cursorPosition);

        // Insert a newline at the cursor position
        const updatedText = `${textBeforeCursor}\n${textAfterCursor}`;

        handleNewText(updatedText);

        // Optional: Move the cursor to the correct position after the newline
        setTimeout(() => {
          e.target.selectionStart = e.target.selectionEnd = cursorPosition + 1;
        }, 0);
      }
    };

    const handleNewSuggestion = (suggestion: Suggestion, index: number = 0) => {
      setMessage(prevMessage => {
        if (!prevMessage || !prevMessage.rich_message.suggestions) {
          console.log("returning")
          return prevMessage;
        }

        // Clone the suggestions array
        const newSuggestions = [...prevMessage.rich_message.suggestions];

        // Ensure the suggestion object at the index exists
        if (!newSuggestions[index]) {
          newSuggestions[index] = {} as Suggestion;
        }

        // Update the suggestion text
        newSuggestions[index] = suggestion as Suggestion;

        // Return the new state with the updated suggestions array
        return {
          ...prevMessage,
          rich_message: {
            ...prevMessage.rich_message,
            suggestions: newSuggestions
          }
        };
      });
  }

    // const handleNewSuggestion = (suggestion: string, index: number = 0) => {
    //   setMessage(prevMessage => {
    //     if (!prevMessage || !prevMessage.rich_message.suggestions) {
    //       return prevMessage;
    //     }

    //     // Clone the suggestions array
    //     const newSuggestions = [...prevMessage.rich_message.suggestions];

    //     // Ensure the suggestion object at the index exists
    //     if (!newSuggestions[index]) {
    //       newSuggestions[index] = {} as Suggestion;
    //     }

    //     // Update the suggestion text
    //     newSuggestions[index]["text"] = suggestion;

    //     // Return the new state with the updated suggestions array
    //     return {
    //       ...prevMessage,
    //       rich_message: {
    //         ...prevMessage.rich_message,
    //         suggestions: newSuggestions
    //       }
    //     };
    //   });
    // };


    const addSuggestionNumber = () => {
      setMessage(prevMessage => {
        if (!prevMessage) {
          return null;
        }

        // Clone the current message
        const updatedMessage = { ...prevMessage };

        // Ensure rich_message.suggestions is an array
        if (!updatedMessage.rich_message.suggestions) {
          updatedMessage.rich_message.suggestions = [];
        }

        // Clone the suggestions array and add an empty suggestion
        updatedMessage.rich_message.suggestions = [
          ...updatedMessage.rich_message.suggestions,
          { text: '', type_meta: {} }
        ];

        return updatedMessage;
      });
    };



    const removeSuggestionNumber = () => {
      setMessage(prevMessage => {
        if (!prevMessage || !prevMessage.rich_message.suggestions) {
          return prevMessage;
        }

        // Clone the current message
        const updatedMessage = { ...prevMessage };

        // Clone the suggestions array without the last element
        updatedMessage.rich_message.suggestions = prevMessage.rich_message.suggestions.slice(0, -1);

        // TODO: add additional checks to remove edges that may refer to the suggestion

        return updatedMessage;
      });
    };


    const changeFromBot = (e: boolean) => {
      setMessage(prevMessage => {
        if (!prevMessage) {
          return null;
        }

        // Clone the current message and update the from_bot field
        const updatedMessage = {
          ...prevMessage,
          from_bot: e,
        };

        return updatedMessage;
      });
    };
    const handleAddCardtoCarousel = () => {
      setMessage(prevMessage => {
        if (!prevMessage) {
          return null;
        }

        // Clone the current message
        const updatedMessage = { ...prevMessage };

        // Ensure rich_message.cards is an array
        if (!updatedMessage.rich_message.cards) {
          updatedMessage.rich_message.cards = [];
        }

        // Clone the cards array and add an empty card
        updatedMessage.rich_message.cards = [
          ...updatedMessage.rich_message.cards,
          {title: '', image: undefined, description: '', suggestions: []} as CarouselCard // Assuming an empty card is an empty object, adjust if needed
        ];

        return updatedMessage;
      });
    };


    const handleRemoveCardFromCarousel = () => {
      setMessage(prevMessage => {
        if (!prevMessage || !prevMessage.rich_message.cards) {
          return prevMessage;
        }

        // Clone the current message
        const updatedMessage = { ...prevMessage };

        // Clone the cards array without the last element
        updatedMessage.rich_message.cards = prevMessage.rich_message.cards.slice(0, -1);

        return updatedMessage;
      });
    };

    const handleChangeMetadata = (key: string, value: string) => {
      setMessage(prevMessage => {
        if (!prevMessage) {
          return null;
        }

        // Clone the current message
        const updatedMessage = { ...prevMessage };

        // Ensure meta_data is an object
        if (!updatedMessage.metadata) {
          updatedMessage.metadata = {};
        }

        // Clone the meta_data object and update the key/value pair
        updatedMessage.metadata = {
          ...updatedMessage.metadata,
          [key]: value
        };

        return updatedMessage;
      });
    }

    // KEYBOARD SHORTCUTS
    const handleChangeTypeUp = () => {
      //TODO: this function does not seem to pick up the new message type if used twice
      const types = ['text', 'media', 'rich_card', 'carousel', 'suggestions'];
      const currentType = types.indexOf(message?.type as string);
      const newType = types[currentType - 1];
      if (newType) {
        handleChangetype(newType);
      }
    };
    const handleChangeTypeDown = () => {
      const types = ['text', 'media', 'rich_card', 'carousel', 'suggestions'];
      let currentType = types.indexOf(message?.type as string);
      if ((currentType+1) >= types.length) {
        currentType = -1;
      }
      const newType = types[currentType + 1];
      if (newType) {
        handleChangetype(newType);
        console.log("down")
      }
    };
    props.mainEventEmitter.on('key_switchSide', () => {
      handleSwitchFromBot();
    });
    props.mainEventEmitter.on('key_addMessage', () => {
      handleSave(new Event(''));
    });
    const handleSwitchFromBot = () => {
      if (!message) {
        return;
      }
      if (message.type == 'text') {
        changeFromBot(!message?.from_bot);
      }
    }

      return (
        <>
          <div className='pills'>
            <Button className={`pill ${message?.from_bot ? 'active' : ''}`} onClick={function() {changeFromBot(true)}}>Bot says</Button>
            <Button className={`pill user ${!message?.from_bot ? 'active' : ''}`} disabled={message?.type != 'text'} onClick={function() {changeFromBot(false)}}>User says</Button>
          </div>
        <div className='message-preview'>
          {message && <MessageComponent suggestionCallback={function() {console.log("clicked")}} message={message!} messageClass="last" bot_profile_picture={props.design.bot_profile_picture} />}
        </div>
        {message && (
        <Form onSubmit={handleSave} className={message.type}>
          <Form.Group controlId="type">
            <Form.Label>Type</Form.Label>
            <Dropdown onSelect={(e: string) => handleChangetype(e)}>
              <Dropdown.Toggle variant="success" id="dropdown-basic">
                {TextUtils.textToHuman(message?.type)}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item eventKey="text">Text</Dropdown.Item>
                {/*<Dropdown.Item eventKey="media">Media</Dropdown.Item>*/}
                <Dropdown.Item eventKey="rich_card">Rich Card</Dropdown.Item>
                <Dropdown.Item eventKey="carousel">Carousel</Dropdown.Item>
                <Dropdown.Item eventKey="suggestions">Suggestions</Dropdown.Item>

              </Dropdown.Menu>
            </Dropdown>
          </Form.Group>
          {(message?.type === 'media') && (
            <Form.Group>
              <Form.Label>Media file</Form.Label>
              <FileUploader onUpload={singleImageUploaded} />
            </Form.Group>
          )}
          {(message?.type == 'rich_card') && (
            <CardEditor callback={handleNewCard} index={0} initialCard={(message.rich_message && message.rich_message!.cards && message.rich_message!.cards!.length > 0) ? message.rich_message!.cards![0] : undefined} />
          )}
          {(message?.type == 'carousel') && (
            <>
            {[...Array(message?.rich_message.cards?.length)].map((_, index) => (
              <CardEditor key={"carousel-card-"+(message._id ? message._id : "fixed") +index.toString()} callback={handleNewCard} index={index} initialCard={(message.rich_message && message.rich_message!.cards && message.rich_message!.cards!.length > 0) ? message.rich_message!.cards![index] : undefined} />
            ))}
            <Form.Label>Add/Remove carousel cards</Form.Label>
            <AddRemoveButtons addRemoveLabel="card" addSuggestionCallback={function() {handleAddCardtoCarousel()}} removeSuggestionCallback={function() {handleRemoveCardFromCarousel()}} showRemoveSuggestionsButton={(message && message.rich_message && message.rich_message.cards && message?.rich_message.cards?.length > 0) == true} showAddSuggestionsButton={!message.rich_message.cards || (message.rich_message.cards.length < 10)} />
            </>
          )}
          {(message?.type != "text") && (
            <hr/>
          )}
          {(message?.type != 'carousel' && message?.type != 'rich_card' && message?.type != 'media') && (
            <Form.Group controlId="text">
              <Form.Label>Text</Form.Label>
              <Form.Control
                as="textarea"
                value={message?.text}
                onKeyDown={(e) => handleKeyDown(e)}
                onChange={(e) => handleNewText(e.target.value)}
                className='textarea-message'
              />
            </Form.Group>
          )}
          {(message?.type != 'text' && message.rich_message && message.rich_message.suggestions) && (
            <>
              {[...Array(message?.rich_message.suggestions?.length)].map((_, index) => (
                <SuggestionEditor
                  suggestion={message.rich_message.suggestions![index] ? message.rich_message.suggestions![index] : undefined}
                  index={index}
                  callback={handleNewSuggestion}
                  key={message._id + "-suggestions-"+index.toString()}
                />
              ))}
              <br/>
              <Form.Label>Message suggestions</Form.Label>
              <AddRemoveButtons addRemoveLabel='suggestion' addSuggestionCallback={function() {addSuggestionNumber()}} removeSuggestionCallback={function() {removeSuggestionNumber()}} showRemoveSuggestionsButton={(message && message.rich_message && message.rich_message.suggestions && message.rich_message.suggestions.length > 0)} showAddSuggestionsButton={(message.rich_message == undefined) || (message.rich_message && message.rich_message!.suggestions && message.rich_message.suggestions.length < 10) } />
            </>
          )}
          {/* Loop through Metadatautils.getMandatoryMetadata(message) array and render a metadata editor for each element in the array */}
          {MetadataUtils.getMetadataForMessage(message).map((metadataspecs : MetadataSpecs, index) => (
            <>
            <Form.Label>Metadata: {TextUtils.textToHuman(metadataspecs.key)}</Form.Label>
            <ValidatedFormControl
              key={message!._id + "-" + metadataspecs.key}
              value={message!.metadata && message!.metadata[metadataspecs.key] ? message!.metadata[metadataspecs.key] : ''}
              onChange={(newV: string) => handleChangeMetadata(metadataspecs.key, newV)}
              type={metadataspecs.type}
              placeholder={metadataspecs.placeholder}
              maxLength={metadataspecs.maxLenght}
              mandatory={metadataspecs.mandatory}
            />
            {metadataspecs.help_url && (
              <a style={{fontSize: 12}} href={metadataspecs.help_url} target="_blank" rel="noopener noreferrer"><RiQuestionFill />{` `}Learn more about this metadata</a>
            )}
            <br/>
            <br/>
            </>
          ))}
          <br/>
          <Button variant="primary" id="submit"  className='maincta' type="submit">
            {props.message ? 'Save' : 'Add'}
          </Button>
        </Form>
        )}
        </>
      )
}
