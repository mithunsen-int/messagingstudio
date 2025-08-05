import React from 'react';
import { BEdge } from '@/utils/types';
import './MessageComponent.scss'
import './ChoicePicker.scss'

interface ChoicePickerProps {
    edges: BEdge[];
    callback(choice: string, choice_label: string): void;
    stackToBottom: boolean;
}

export const ChoicePicker = (props: ChoicePickerProps) => {
    return (
        <div className={`message interactive ${props.stackToBottom ? 'bottom' : ''}`}>
            <div className={`choices from-bot`}>
                {props.edges.map((e) => {
                    return (
                        <div key={e._id} className="choice" onClick={function(){props.callback(e._id, e.label)}} >
                            <p>{e.label}</p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
