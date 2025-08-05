import  {useEffect, useState} from 'react';
import './MessageComponent.scss'
import { CarouselCard, Suggestion, UploadedImage } from '@/utils/types';
import { Form, Dropdown} from 'react-bootstrap';
import { FileUploader } from './FileUploader';
import { AddRemoveButtons } from './AddRemoveButtons';
import { ValidatedFormControl } from './ValidatedFormControl';
import { SuggestionEditor } from './SuggestionEditor';
import { MrsApi } from '@/utils/MrsApi';
import { UploadedImagePreview } from './UploadedImagePreview';
import { TextUtils } from '@/utils/TextUtils';

interface CardEditorProps {
    initialCard?: CarouselCard;
    index: number;
    callback(card: CarouselCard, index: number): void;
}

export const CardEditor = (props: CardEditorProps) => {
    const [showAdvancedSizeSettings, setShowAdvancedSizeSettings] = useState(false);

    const [card, setCard] = useState<CarouselCard | {
        title: '',
        description: '',
        image: undefined,
        suggestions: [],
        height: 'MEDIUM_HEIGHT',
        width: 'MEDIUM_WIDTH',
        orientation: 'VERTICAL'
        thumbnail: undefined;
    }>();

    useEffect(() => {
        if (!props.initialCard) {
            const cc : CarouselCard = {}
            cc.suggestions = []
            setCard(cc);
            setShowAdvancedSizeSettings(false);
        } else {
            setCard(props.initialCard!)
            showAdvancedSettingsOrHideIt(props.initialCard!)
        }
    }, [props.initialCard]);

    const singleImageUploaded = (ncard : CarouselCard, image: UploadedImage) => {
        if (ncard) {
            ncard.image = image
            if (!ncard.height) {
                ncard.height = 'MEDIUM_HEIGHT'
            }
            if (!ncard.width) {
                ncard.width = 'MEDIUM_WIDTH'
            }
            if (!ncard.orientation) {
                ncard.orientation = 'VERTICAL'
            }
            setCard(ncard)
            showAdvancedSettingsOrHideIt(ncard);
            props.callback(ncard, props.index)
        }
    }

    const showAdvancedSettingsOrHideIt = (checkCard: CarouselCard) => {
        if (checkCard.height != 'MEDIUM_HEIGHT' || checkCard.orientation != 'VERTICAL') {
            console.log('setting show advanced size settings to true')
            setShowAdvancedSizeSettings(true);
        } else {
            setShowAdvancedSizeSettings(false);
        }
    }

    const singleImageUploadedThumbnail = (ncard : CarouselCard, image: UploadedImage) => {
        if (ncard) {
            ncard.thumbnail = image
            setCard(ncard)
            props.callback(ncard, props.index)
        }
    }

    const handleTitleChanged = (ncard : CarouselCard, newtitle: string) => {
        if (ncard) {
            ncard.title = newtitle
            setCard(ncard)
            props.callback(ncard, props.index)
        }
    }

    const handleSubTitleChanged = (ncard : CarouselCard, newtitle: string) => {
        if (ncard) {
            ncard.description = newtitle
            setCard(ncard)
            props.callback(ncard, props.index)
        }
    }

    const handleSuggestionsChanged = (ncard: CarouselCard, suggestions: Suggestion[]) => {
        if (ncard) {
            ncard.suggestions = suggestions
            setCard(ncard)
            props.callback(ncard, props.index)
        }
    }
    const addSuggestion = (ncard: CarouselCard) => {
        if (ncard) {
            if (ncard.suggestions === undefined) {
                ncard.suggestions = []
            }
            ncard.suggestions!.push({ text: "" } as Suggestion)
            setCard(ncard)
            props.callback(ncard, props.index)
        }
    }
    const removeSuggestion = (ncard: CarouselCard) => {
        if (!ncard.suggestions) {
            return;
        }
        if (ncard.suggestions.length === 0) {
            return;
        }
        const last_suggestion = ncard.suggestions[ncard.suggestions.length - 1]
        if (last_suggestion.edge_id) {
            //we need to delete the edge too
            MrsApi.deleteEdge(last_suggestion.edge_id)
        }
        ncard.suggestions.pop()
        setCard(ncard)
        props.callback(ncard, props.index)
    }

    const handleChangeHeight = (ncard: CarouselCard, height: string) => {
        if (ncard) {
            ncard.height = height
            setCard(ncard)
            props.callback(ncard, props.index)
        }
    }
    const handleChangeWidth = (ncard: CarouselCard, width: string) => {
        if (ncard) {
            ncard.width = width
            setCard(ncard)
            props.callback(ncard, props.index)
        }
    }
    const handleChangeOrientation = (ncard: CarouselCard, orientation: string) => {
        if (ncard) {
            ncard.orientation = orientation
            setCard(ncard)
            props.callback(ncard, props.index)
        }
    }

    return (
        <>
        <Form.Label>Card #{props.index+1}</Form.Label>
        <Form.Group>
              <Form.Label className='sublabel'>Media file</Form.Label>
              {card && card.image && card.image.url && (
                <UploadedImagePreview image={card.image} className='editor-image-preview' />
              )}
              <FileUploader onUpload={function(image: UploadedImage) {singleImageUploaded(card!, image)}} />
        </Form.Group>
        {card && card.image && card.image!.content_type && card.image!.content_type.indexOf('video') > -1 && (
            <Form.Group>
                <Form.Label className='sublabel'>Thumbnail file</Form.Label>
                {card && card.thumbnail && card.thumbnail.url && (
                    <UploadedImagePreview image={card.thumbnail} className='editor-image-preview' />
                )}
                <FileUploader onUpload={function(image: UploadedImage) {singleImageUploadedThumbnail(card!, image)}} />
            </Form.Group>
        )}
        {card && card.image && (
            //add a dropdown to select the height. Show a flip for the advanced settings
            <>
                <Form.Group controlId="width">
                    <Form.Label className='sublabel'>Card Width</Form.Label>
                    <Dropdown onSelect={(e: string) => handleChangeWidth(card!, e)}>
                        <Dropdown.Toggle variant="success" id="dropdown-basic">
                            {TextUtils.textToHuman(card?.width ?? "")}
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                            <Dropdown.Item eventKey="SMALL_WIDTH">Small width</Dropdown.Item>
                            <Dropdown.Item eventKey="MEDIUM_WIDTH">Medium width</Dropdown.Item>
                        </Dropdown.Menu>
                    </Dropdown>
                </Form.Group>
                <br/>
                <Form.Group controlId="advanced" className='sublabel-check'>
                    <Form.Check
                        type="switch"
                        id="advanced-switch"
                        className='sublabel'
                        label={`${ !showAdvancedSizeSettings ? "Default height and orientation" : "Advanced height and orientation" }`}
                        onChange={() => setShowAdvancedSizeSettings(!showAdvancedSizeSettings)}
                    />
                </Form.Group>
            </>
        )}
        {card && card.image && showAdvancedSizeSettings && (
            //add a dropdown to select the height
            <Form.Group controlId="height">
                <Form.Label className='sublabel'>Card Height</Form.Label>
                <Dropdown onSelect={(e: string) => handleChangeHeight(card!, e)}>
                    <Dropdown.Toggle variant="success" id="dropdown-basic">
                        {TextUtils.textToHuman(card?.height ?? "")}
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                        <Dropdown.Item eventKey="SHORT_HEIGHT">Short height</Dropdown.Item>
                        <Dropdown.Item eventKey="MEDIUM_HEIGHT">Medium height</Dropdown.Item>
                        <Dropdown.Item eventKey="TALL_HEIGHT">Tall height</Dropdown.Item>
                    </Dropdown.Menu>
                </Dropdown>
            </Form.Group>
        )}
        {card && card.image && showAdvancedSizeSettings && (
            //add a dropdown to select the height
            <Form.Group controlId="orientation">
                <Form.Label className='sublabel'>Card Orientation</Form.Label>
                <Dropdown onSelect={(e: string) => handleChangeOrientation(card!, e)}>
                    <Dropdown.Toggle variant="success" id="dropdown-basic">
                        {TextUtils.textToHuman(card?.orientation ?? "")}
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                        <Dropdown.Item eventKey="VERTICAL">Vertical</Dropdown.Item>
                        <Dropdown.Item eventKey="HORIZONTAL">Horizontal</Dropdown.Item>
                    </Dropdown.Menu>
                </Dropdown>
            </Form.Group>
        )}
        <Form.Group controlId="title">
            <Form.Label className='sublabel'>Card Title</Form.Label>
            <ValidatedFormControl
                type='text'
                placeholder='Card Title'
                value={card?.title}
                key={card?.description}
                onChange={(e) => handleTitleChanged(card!, e)}
                maxLength={80}
                mandatory={false}
            />
        </Form.Group>
        <Form.Group controlId="description">
            <Form.Label className='sublabel'>Card Description</Form.Label>
            <Form.Control
                as="textarea"
                value={card?.description}
                key={card?.title}
                onChange={(e) => handleSubTitleChanged(card!, e.target.value)}
                className='textarea-message'
            />
        </Form.Group>
        <Form.Label className='sublabel'>Card suggestions</Form.Label>
        {card && card.suggestions && (
            <>
            {[...Array(card?.suggestions.length)].map((_, index) => (
                <SuggestionEditor
                    key={index}
                    index={index}
                    suggestion={card?.suggestions![index]}
                    callback={(e: Suggestion, index: number) => {
                        const newSuggestions = card?.suggestions || [];
                        if (!newSuggestions[index]) {
                            newSuggestions[index] = {
                                text: "",
                                // type: 'default',
                                type_meta: {}};
                        }
                        newSuggestions[index].text = e.text;
                        newSuggestions[index].type = e.type;
                        newSuggestions[index].type_meta = e.type_meta;
                        handleSuggestionsChanged(card!, newSuggestions);
                    }}
                />
                // <Form.Group controlId={`suggestion-${index}`} key={index}>
                //     <Form.Label className="sublabel">Card #{props.index} Suggestion {index + 1}</Form.Label>
                //     <ValidatedFormControl
                //         type='text'
                //         placeholder={`Suggestion ${index + 1}`}
                //         value={(card?.suggestions && card?.suggestions![index]) ? card?.suggestions[index].text : ""}
                //         onChange={(e) => {
                //             const newSuggestions = card?.suggestions || [];
                //             if (!newSuggestions[index]) {
                //                 newSuggestions[index] = {text: ""};
                //             }
                //             newSuggestions[index].text = e;
                //             handleSuggestionsChanged(card!, newSuggestions);
                //         }}
                //         maxLength={25}
                //     />
                // </Form.Group>
            ))}
            <AddRemoveButtons addRemoveLabel='card suggestion' addSuggestionCallback={function() {addSuggestion(card)}} removeSuggestionCallback={function() {removeSuggestion(card)}} showRemoveSuggestionsButton={card.suggestions && card.suggestions.length > 0} showAddSuggestionsButton={(!card.suggestions) || (card.suggestions.length < 4)} />
            </>
        )}
        </>
    )
}
