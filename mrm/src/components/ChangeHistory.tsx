import React, {useState } from 'react';
import { Change } from '@/utils/types';
import { EventEmitter } from 'events';
import { Toast, ToastContainer } from 'react-bootstrap';
import './ChangeHistory.scss'
import { RiCheckFill } from 'react-icons/ri';

interface ChangeHistoryProps {
    mainEventEmitter: EventEmitter;
}

export const ChangeHistory = (props: ChangeHistoryProps) => {
    const [changes, setChanges] = useState<Change[]>([]);

    //obswerve the main event emitter for changes
    props.mainEventEmitter.on('messageAdded', () => {
        const nc = {
            type: 'messageAdded',
            visible: true,
            message: 'Message added!'
        } as Change;
        setChanges([...changes, nc]);
        setTimeout(() => {
            toggleToast(nc);
        }, 4000);
    });
    props.mainEventEmitter.on('messageEdited', () => {
        const nc = {
            type: 'messageEdited',
            visible: true,
            message: 'Message saved!'
        } as Change;
        setChanges([...changes, nc]);
        setTimeout(() => {
            toggleToast(nc);
        }, 4000);
    });

    props.mainEventEmitter.on('shareLinkCopied', () => {
        const nc = {
            type: 'shareLinkCopied',
            visible: true,
            message: 'Share link copied!'
        } as Change;
        setChanges([...changes, nc]);
        setTimeout(() => {
            toggleToast(nc);
        }, 4000);
    });
    props.mainEventEmitter.on('key_switchSide', () => {
        const nc = {
            type: 'key_switchSide',
            visible: true,
            message: 'Side of message changed'
        } as Change;
        setChanges([...changes, nc]);
        setTimeout(() => {
            toggleToast(nc);
        }, 4000);
    });

    // const showToastWithMessage = (message: string, variant : string = 'success') => {
    //     setToastText(message)
    //     setToastVariant(variant)
    //     setShowToast(true);
    //     setTimeout(() => {
    //         //setShowToast(false);
    //     }, 4000);
    // }

    const fromTypeToVariant = (type: string) : string => {
        return 'success'
    }

    const toggleToast = (change: Change) => {
        //loop through the changes and set the one that matches the change to false
        const newChanges = changes.map((c) => {
            if (c == change) {
                c.visible = false;
            }
            return c;
        });
        setChanges(newChanges);
    }

    return (
        <div className="change-history">
            <ToastContainer>
                {changes.map((change, index) => (
                    <Toast key={index} bg={fromTypeToVariant(change.type)} onClose={function() {toggleToast(change) }} show={change.visible} animation={true}>
                        <Toast.Body>
                            {fromTypeToVariant(change.type) == 'success' && (
                                <span className='inlineicon'>
                                    <RiCheckFill />
                                </span>
                            )}
                            {change.message}
                        </Toast.Body>
                    </Toast>
                ))}
            </ToastContainer>
        </div>
    )
}
