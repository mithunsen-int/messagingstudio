import React, { useEffect, useState } from 'react';
import { Card, Container, Image } from 'react-bootstrap';
import { Message, Suggestion } from '@/utils/types';
import './MessageComponent.scss'
import { MdCall, MdNavigation, MdPublic } from "react-icons/md";
import { VideoElement } from './VideoElement';
import { MobucksIdLabel } from './MobucksIdLabel';

interface MessageProps {
    message: Message;
    messageClass?: string
    bot_profile_picture?: string
    bot_name?: string,
    designMetadata?: Record<string, string> | {},
    suggestionCallback: (suggestion: Suggestion) => void | undefined
}

export const MessageComponent = (props: MessageProps) => {
    const [showProfilePicture, setShowProfilePicture] = useState(false);

    useEffect(() => {
        if (props.message.from_bot) {
            setShowProfilePicture(true);
            if (props.message.type == 'suggestions' && !props.message.text) {
                setShowProfilePicture(false);
            }
            if (props.message.type == 'suggestions' && props.message.text && props.message.text.length == 0) {
                setShowProfilePicture(false);
            }
            if (props.message.type == 'carousel' || props.message.type == 'rich_card') {
                setShowProfilePicture(false);
            }
        }
    }, [props.message]);


    return (
        <div className={`message ${props.message.type ?? ""} ${props.messageClass ?? ""}`}>
            {props.message.type != "rich_card" && props.message.type != 'carousel' && (
                <>
                {showProfilePicture && <Image className="profilePicture" src={props.bot_profile_picture} />}
                {((props.message.text && props.message.text.length > 0) || (props.message.rich_message && props.message.rich_message.image)) && (
                    <div className={`bubble ${props.message.from_bot ? 'from-bot' : 'from-user'}`}>
                        {props.message.rich_message && props.message.rich_message.image && props.message.rich_message.image.content_type.indexOf("image") > -1 && <Image className="media" src={props.message.rich_message.image.url} />}
                        {props.message.rich_message && props.message.rich_message.image && props.message.rich_message.image.content_type.indexOf("video") > -1 && <VideoElement className='media' image={props.message.rich_message.image} />}
                        {props.message.text && ({__html: props.message.text.replace("\n", "<br/>")}) && <p dangerouslySetInnerHTML={{__html: props.message.text.replace("\n", "<br/>")}}></p>}
                    </div>
                )}
                </>
            )}
            {props.message.type == "rich_card" && props.message.rich_message && props.message.rich_message.cards && props.message.rich_message.cards.length > 0 && (
                <Card className={`height-${props.message.rich_message.cards[0].height} width-${props.message.rich_message.cards[0].width} orientation-${props.message.rich_message.cards[0].orientation}`}>
                    {props.message.rich_message.cards[0].image && props.message.rich_message.cards[0].image.content_type.indexOf("image") > -1 && <Card.Img variant="top" src={props.message.rich_message.cards[0].image.url} />}
                    {props.message.rich_message.cards[0].image && props.message.rich_message.cards[0].image.content_type.indexOf("video") > -1 && <VideoElement className='card-img-top' image={props.message.rich_message.cards[0].image} />}
                    {/* <Card.Header><Image src={props.message.rich_message.cards[0].image}/></Card.Header> */}
                    <Card.Body>
                        <Card.Title>{props.message.rich_message.cards[0].title}</Card.Title>
                        <textarea readOnly={true} id={'cardDescription'}>
                            {props.message.rich_message.cards[0].description}
                        </textarea>
                        {props.message.rich_message.cards[0].suggestions && props.message.rich_message.cards[0].suggestions.length > 0 && (
                            <div className='card-suggestions-wrapper'>
                            {props.message.rich_message.cards[0].suggestions.map((suggestion, index) => (
                                <div className='card-suggestion' key={index} onClick={props.suggestionCallback ? function() {props.suggestionCallback(suggestion) } : function(){console.log("click on card suggestion")}}>
                                    <Card.Link href={suggestion.payload}>{suggestion.text}</Card.Link>
                                    {props.designMetadata && props.designMetadata["show_id"] && (props.designMetadata["show_id"] == true || props.designMetadata["show_id"] == "true")  && (
                                        <MobucksIdLabel position="bottom" flow_id={props.message.flow} />
                                    )}
                                </div>
                            ))}
                            </div>
                        )}
                    </Card.Body>
                </Card>
            )}
            {props.message.type == "carousel" && props.message.rich_message && props.message.rich_message.cards && props.message.rich_message.cards.length > 0 && (
                <div className="carousel-wrapper">
                    {props.message.rich_message.cards.map((card, index) => (
                        <Card key={index} className={`height-${card.height} width-${card.width} orientation-${card.orientation}`}>
                            {card.image && card.image.content_type.indexOf("image") > -1 && <Card.Header><Card.Img variant="top" src={card.image.url} /></Card.Header>}
                            {card.image && card.image.content_type.indexOf("video") > -1 && <VideoElement className='card-img-top' image={card.image} />}
                            {/* <Card.Header><Image src={props.message.rich_message.cards[0].image}/></Card.Header> */}
                            <Card.Body>
                            {(card.title || card.description) && (
                                <>
                                <Card.Title className={card.image ? 'top10important' : 'top10important'}>{card.title}</Card.Title>
                                <textarea disabled id={'cardDescription'}>
                                    {card.description}
                                </textarea>
                                </>
                            )}
                            {card.suggestions && card.suggestions.length > 0 && (
                                <div className='card-suggestions-wrapper'>
                                {card.suggestions.map((suggestion, index) => (
                                    <div className='card-suggestion' key={index} onClick={props.suggestionCallback ? function() {props.suggestionCallback(suggestion) } : function(){console.log("click on card suggestion")}}>
                                        <Card.Link>
                                            {suggestion.type == 'browser' && <MdPublic className='suggestion-icon' />}
                                            {suggestion.type == 'location' && <MdNavigation className='suggestion-icon' />}
                                            {suggestion.type == 'dial' && <MdCall className='suggestion-icon' />}
                                            {suggestion.text}
                                        </Card.Link>
                                        {props.designMetadata && props.designMetadata["show_id"] && (props.designMetadata["show_id"] == true || props.designMetadata["show_id"] == "true")  && (
                                            <MobucksIdLabel position="left" flow_id={props.message.flow} edge_id={suggestion.edge_id} suggestion_text={suggestion.text} id_type="postback_id" />
                                        )}
                                    </div>
                                ))}
                                </div>
                            )}
                        </Card.Body>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
