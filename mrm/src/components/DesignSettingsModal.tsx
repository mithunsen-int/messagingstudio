import React, { useEffect, useState } from 'react';
import { Modal, Button, Form, Image, Dropdown } from 'react-bootstrap';
import { Design, Flow, UploadedImage } from '@/utils/types';
import './MessageComponent.scss'
import { MrsApi } from '@/utils/MrsApi';
import { FileUploader } from './FileUploader';
import './DesignSettingsModal.scss'
import { MetadataComposer } from './MetadataComposer';
import { MetadataUtils } from '@/utils/MetadataUtils';

interface DesignSettingsModalProps {
    shown: boolean;
    toggleShown: () => void;
    onSubmit: () => void;
    design: Design | null;
    flows: Flow[];
}

export const DesignSettingsModal = (props: DesignSettingsModalProps) => {
    const [designName, setDesignName] = React.useState(props.design?.name);
    const [botName, setBotName] = React.useState(props.design?.bot_name);
    const [botProfilePicture, setBotProfilePicture] = React.useState(props.design?.bot_profile_picture);
    const [botDescription, setBotDescription] = React.useState(props.design?.bot_description);
    const [startingFlowSelected, setStartingFlowSelected] = useState<Flow | undefined>(undefined)
    const [startingFlowIdSelected, setStartingFlowIdSelected] = useState<String | undefined>(undefined)
    const [metadata, setMetadata] = useState(props.design?.metadata) as [Record<string, string>, (metadata: Record<string, string>) => void];

    const save = async (e: any) => {
        e.preventDefault();
        if (props.design) {
            await MrsApi.updateDesign(props.design._id, designName, botName, botProfilePicture,botDescription);
        }
        props.onSubmit();
    }

    const fileUploadedHandler = (image : UploadedImage) => {
        setBotProfilePicture(image.url);
    }

    useEffect(() => {
        setDesignName(props.design?.name);
        setBotProfilePicture(props.design?.bot_profile_picture);
        setBotName(props.design?.bot_name);
        setBotDescription(props.design?.bot_description);
    }, [props.design]);

    useEffect(() => {
        var defaultStartingPoint = props.flows[0]
        if (props.design?.first_flow) {
            for (let i = 0; i < props.flows.length; i++) {
                if (props.flows[i]._id == props.design.first_flow) {
                    defaultStartingPoint = props.flows[i]
                }
            }
        }
        if (defaultStartingPoint) {
            setStartingFlowSelected(defaultStartingPoint)
            editStartingFlow(defaultStartingPoint._id)
        }
    }, [props.flows]);

    useEffect(() => {
        for (let i = 0; i < props.flows.length; i++) {
            if (props.flows[i] && props.flows[i]._id == startingFlowIdSelected) {
                setStartingFlowSelected(props.flows[i])
                editStartingFlow(props.flows[i]._id)
            }
        }
    }, [startingFlowIdSelected]);

    const editStartingFlow = async (flow_id : string) => {
        if (flow_id && props.design?.first_flow != flow_id) {
            await MrsApi.updateDesign(props.design?._id ?? "", undefined, undefined, undefined,undefined,flow_id)
        }
    }
    const handleMetaChange = async (meta : Record<string, string>) => {
        //merge the new meta with the one in props.design
        const final_meta = {...props.design?.metadata, ...meta}
        setMetadata(final_meta)
        if (props.design) {
            // Create a new object with the updated text
            await MrsApi.updateDesign(props.design._id, undefined, undefined, undefined,undefined,undefined,undefined,final_meta)
        }
    }


    return (
        <Modal show={props.shown} onHide={props.toggleShown} className='modal-xl modal-settings'>
        <Form onSubmit={save}>
            <Modal.Header closeButton>
            <Modal.Title>{props.design?.name} settings</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form.Group controlId="formDesignName">
                    <Form.Label>Design name</Form.Label>
                    <Form.Control type="text" placeholder="Enter design name" value={designName} onChange={(e) => setDesignName(e.target.value)} />
                </Form.Group>
                <Form.Group controlId="botName">
                    <br/>
                    <Form.Label>Bot name</Form.Label>
                    <Form.Control type="text" placeholder="Enter the name of the bot" value={botName} onChange={(e) => setBotName(e.target.value)} />
                </Form.Group>
                <br/>
                <Form.Group controlId="botProfilePicture">
                    <Form.Label>Bot Profile picture</Form.Label>
                    <br/>
                    <Image src={botProfilePicture} className="profilePicture" />
                    <FileUploader onUpload={fileUploadedHandler} />
                </Form.Group>
                <Form.Group controlId="botDescription">
                    <br/>
                    <Form.Label>Brand and campaign description</Form.Label>
                    <Form.Control type="text" placeholder="Enter the Brand and campaign description" value={botDescription} onChange={(e) => setBotDescription(e.target.value)} />
                </Form.Group>
                <Form.Group>
                    <Form.Label>Design options</Form.Label>
                    <br/>
                    <MetadataComposer fields={MetadataUtils.designMetadataFields()} initial_metadata={props.design?.metadata} onMetadataChange={(e : Record<string, string> ) => { handleMetaChange(e) }} />
                </Form.Group>
                {startingFlowSelected && (
                    <Form.Group>
                        <Form.Label>Starting Message</Form.Label>
                        <Dropdown onSelect={(e: String) => setStartingFlowIdSelected(e)}>
                            <Dropdown.Toggle variant="success" id="dropdown-basic">
                                {startingFlowSelected.name}
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                                {props.flows.map((flow) => {
                                    return (
                                        <Dropdown.Item key={flow._id} eventKey={flow._id}>{flow.name}</Dropdown.Item>
                                    )
                                })}
                            </Dropdown.Menu>
                            </Dropdown>
                    </Form.Group>
                )}
            </Modal.Body>
            <Modal.Footer>
            <Button variant="secondary" onClick={props.toggleShown}>
                Close
            </Button>
            <Button variant="primary" type="submit">
                Save Changes
            </Button>
            </Modal.Footer>
        </Form>
      </Modal>
    )
}
