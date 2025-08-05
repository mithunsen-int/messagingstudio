import React from 'react';
import { Button, Tooltip, OverlayTrigger } from 'react-bootstrap';
import { RiArtboard2Line, RiEdit2Fill, RiFolder2Fill, RiImage2Line, RiLayoutRowFill, RiPlayFill, RiQuestionAnswerFill, RiQuestionnaireFill, RiSettings2Fill, RiTableFill, RiText } from 'react-icons/ri';

interface MessageTypeIconProps {
    type: string;
}

export const MessageTypeIcon = (props: MessageTypeIconProps) => {
    const tooltip = (label : string) => (
        <Tooltip id="tooltip">
          {label}
        </Tooltip>
      );

    return (
        <div className='nodeIcon'>
            <OverlayTrigger placement="bottom" overlay={tooltip(props.type)}>
                <>
                {props.type === 'text' && <RiText />}
                {props.type === 'rich_card' && <RiLayoutRowFill />}
                {props.type === 'carousel' && <RiTableFill />}
                {props.type === 'media' && <RiImage2Line />}
                {props.type === 'suggestions' && <RiQuestionnaireFill />}
                </>
            </OverlayTrigger>
        </div>
    )
}
