import { Button, Tooltip, OverlayTrigger } from 'react-bootstrap';
import './AddRemoveButtons.scss';
import { RiAddCircleFill, RiDeleteBackFill } from 'react-icons/ri';

interface AddRemoveButtonsProps {
    addSuggestionCallback: () => void;
    removeSuggestionCallback: () => void;
    showRemoveSuggestionsButton: boolean;
    showAddSuggestionsButton: boolean;
    addRemoveLabel: string
}

export const AddRemoveButtons = (props: AddRemoveButtonsProps) => {
    const tooltip = (label : string) => (
        <Tooltip id="tooltip">
          {label}
        </Tooltip>
      );

    return (
        <div className="addRemoveSuggestionsButtons">
            {props.showAddSuggestionsButton && (
            <OverlayTrigger placement="left" overlay={tooltip(" Add "+props.addRemoveLabel)}>
                <Button
                variant="secondary"
                onClick={() => props.addSuggestionCallback()}
                >
                    <RiAddCircleFill />
                </Button>
            </OverlayTrigger>
            )}
            {props.showRemoveSuggestionsButton && (
                <OverlayTrigger placement="left" overlay={tooltip("Remove "+props.addRemoveLabel)}>
                    <Button
                        variant="danger"
                        onClick={() => props.removeSuggestionCallback()}
                        style={{ marginLeft: '10px' }}
                    >
                        <RiDeleteBackFill />
                    </Button>
                </OverlayTrigger>
            )}
        </div>
    )
}
