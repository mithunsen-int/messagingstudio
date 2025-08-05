import { Suggestion } from '@/utils/types';
import React, { useEffect, useState } from 'react';
import { Form, Row, Col, Dropdown } from 'react-bootstrap';
import { ValidatedFormControl } from './ValidatedFormControl';
import { RiCalendar2Fill, RiCheckDoubleFill, RiChromeFill, RiNavigationFill, RiPhoneFill } from 'react-icons/ri';
import { MetadataComposer } from './MetadataComposer';

interface SuggestionEditorProps {
    suggestion?: Suggestion;
    index: number;
    callback(suggestion: Suggestion, index: number): void;
}

// ValidatedFormControl component
export const SuggestionEditor = ( props : SuggestionEditorProps) => {
    const [suggestion, setSuggestion] = useState(undefined as Suggestion | undefined)

    const metadatatypemap = {
        'calendarAction' : [
            {
                'type':'calendar',
                'mandatory':true,
                'name':'startTime'
            },
            {
                'type':'calendar',
                'mandatory':true,
                'name':'endTime'
            },
            {
                'type':'text',
                'mandatory':true,
                'name':'title'
            },
            {
                'type':'text',
                'mandatory':false,
                'name':'description'
            },
        ],
        'urlAction' : [
            {
                'type':'text',
                'mandatory':true,
                'name':'url'
            },
            {
                'type':'text',
                'mandatory':false,
                'name':'application'
            }
        ],
        'dialerAction' : [
            {
                'type':'tel',
                'mandatory':true,
                'name': 'phoneNumber'
            }
        ],
        'mapAction' : [
            {
                'type':'map',
                'mandatory':true,
                'name' : 'latitude'
            },
            {
                'type':'map',
                'mandatory':true,
                'name' : 'longitude'
            },
            {
                'type':'text',
                'mandatory':false,
                'name' : 'label'
            }
        ],
    }

    useEffect(() => {
        if (!props.suggestion) {
            const s : Suggestion = {
                text: '',
                // type: 'default',
                type_meta: {}
            }
            setSuggestion(s)
        } else {
            setSuggestion(props.suggestion)
        }
    }, []);

    const handleTextChange = (suggestion_text : string) => {
        if (suggestion) {
            // Create a new object with the updated text
            const updatedSuggestion: Suggestion = {
                ...suggestion,
                text: suggestion_text,
            };

            // Update the state with the new suggestion object
            setSuggestion(updatedSuggestion);

            // Call the callback function with the updated suggestion and index
            console.log(updatedSuggestion)
            props.callback(updatedSuggestion, props.index);
        }
    }
    const handleChangetype = (suggestion_type : string) => {
        if (suggestion) {
            // Create a new object with the updated text
            const updatedSuggestion: Suggestion = {
                ...suggestion,
                type: suggestion_type,
            };

            // Update the state with the new suggestion object
            setSuggestion(updatedSuggestion);

            // Call the callback function with the updated suggestion and index
            console.log(updatedSuggestion)
            props.callback(updatedSuggestion, props.index);
        }
    }

    const handleMetaChange = (suggestion_meta : Record<string, string>) => {
        if (suggestion) {
            // Create a new object with the updated text
            const updatedSuggestion: Suggestion = {
                ...suggestion,
                type_meta: suggestion_meta,
            };

            // Update the state with the new suggestion object
            setSuggestion(updatedSuggestion);

            // Call the callback function with the updated suggestion and index
            console.log(updatedSuggestion)
            props.callback(updatedSuggestion, props.index);
        }
    }

    return (
        <>
        <Form.Group controlId={`suggestion-${props.index}`}>
            <Form.Label>Suggestion {props.index + 1}</Form.Label>
            <Row>
                <Col xs={10}>
                    <ValidatedFormControl
                        type='string'
                        placeholder={`Suggestion ${props.index + 1}`}
                        value={props.suggestion?.text}
                        onChange={(e : string ) => { handleTextChange(e) }}
                        maxLength={25}
                        mandatory={true}
                    />
                </Col>
                <Col xs={2}>
                    <Dropdown onSelect={(e: string) => handleChangetype(e)}>
                        <Dropdown.Toggle variant="success" id="dropdown-basic">
                            {/* TODO: Instead of default, we should show an icon. right now it shows 'default' */}
                            {suggestion?.type == 'default' && <RiCheckDoubleFill />}
                            {!suggestion?.type && <RiCheckDoubleFill />}
                            {suggestion?.type == 'urlAction' && <RiChromeFill />}
                            {suggestion?.type == 'dialerAction' && <RiPhoneFill />}
                            {suggestion?.type == 'mapAction' && <RiNavigationFill />}
                            {suggestion?.type == 'calendarAction' && <RiCalendar2Fill />}
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                            <Dropdown.Item eventKey="default"><RiCheckDoubleFill /> Default</Dropdown.Item>
                            <Dropdown.Item eventKey="urlAction"><RiChromeFill /> Browser</Dropdown.Item>
                            <Dropdown.Item eventKey="dialerAction"><RiPhoneFill /> Dial</Dropdown.Item>
                            <Dropdown.Item eventKey="mapAction"><RiNavigationFill /> Location</Dropdown.Item>
                            <Dropdown.Item eventKey="calendarAction"><RiCalendar2Fill /> Calendar</Dropdown.Item>
                            {/* <Dropdown.Item eventKey="rich_card">Rich Card</Dropdown.Item>
                            <Dropdown.Item eventKey="carousel">Carousel</Dropdown.Item>
                            <Dropdown.Item eventKey="suggestions">Suggestions</Dropdown.Item> */}

                        </Dropdown.Menu>
                    </Dropdown>
                </Col>
            </Row>
            {suggestion && suggestion.type && suggestion.type != 'default' && (
                <Row className="top10important">
                    <Col>
                        <MetadataComposer fields={metadatatypemap[suggestion.type]} initial_metadata={suggestion.type_meta} onMetadataChange={(e : Record<string, string> ) => { handleMetaChange(e) }} />
                    </Col>
                </Row>
            )}
        </Form.Group>
      </>
    )
}
