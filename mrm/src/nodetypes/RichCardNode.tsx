import { MessageComponent } from '@/components/MessageComponent';
import { MessageTypeIcon } from '@/components/MessageTypeIcon';
import { MobucksIdLabel } from '@/components/MobucksIdLabel';
import { Message, RichMessage } from '@/utils/types';
import { Handle, Position, useConnection } from '@xyflow/react';
import React, { FC, memo, useMemo } from 'react';
import { HandleWithHover } from './HandleWithHover';
import './RichCardNode.scss';
import './nodeTypes.scss';

interface RichCardNodeProps {
  id: string;
  data: {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    handleCount: number;
    message: Message;
    rich_message: RichMessage;
    designMetadata: Record<string, string> | object;
  };
  isConnectable: boolean;
}

const RichCardNode: FC<RichCardNodeProps> = memo(({ id, data, isConnectable }) => {
  const connection = useConnection();
  const isTarget = connection.inProgress && connection.fromNode.id !== id;

  const handles = useMemo(() => {
    // Get the length of message.rich_message.suggestions
    const richMessageSuggestionsLength = data.message.rich_message.suggestions?.length || 0;

    const fromTotalLengthToLabel = (length: number) => {
      //get a total length and return the label string of that choice, if any. otherwise return the id
      let index = 0;
      if (data.message.rich_message && data.message.rich_message.suggestions) {
        for (const suggestion of data.message.rich_message.suggestions) {
          if (index === length) {
            return suggestion.text;
          }
          index++;
        }
      }
      return 'No suggestion found for given length';
    };

    // Render a list of handles based on the total number
    return Array.from({ length: richMessageSuggestionsLength }, (x, i) => {
      const handleId = `suggestion_${i}`;
      return (
        <HandleWithHover
          key={handleId}
          type="source"
          position={Position.Bottom}
          id={handleId}
          cstyle={{ left: 10 + 20 * (i + 1) }}
          className="suggestion-handle"
          tooltip={fromTotalLengthToLabel(i)}
        />
      );
    });
  }, [data.message]);

  const cardHandles = useMemo(() => {
    let cardSuggestionsTotalLength = 0;
    if (data.message.rich_message && data.message.rich_message.cards) {
      data.message.rich_message.cards.forEach((card) => {
        cardSuggestionsTotalLength += card.suggestions?.length || 0;
      });
    }
    const richMessageSuggestionsLength = data.message.rich_message.suggestions?.length || 0;

    const fromTotalLengthToLabel = (length: number) => {
      //get a total length and return the label string of that choice, if any. otherwise return the id
      let index = 0;
      if (data.message.rich_message && data.message.rich_message.cards) {
        for (const card of data.message.rich_message.cards) {
          if (card.suggestions) {
            for (const suggestion of card.suggestions) {
              if (index === length) {
                return suggestion.text;
              }
              index++;
            }
          }
        }
      }
      return 'No suggestion found for given length';
    };

    // Render a list of handles based on the total number
    return Array.from({ length: cardSuggestionsTotalLength }, (x, i) => {
      const handleId = `card_${i}`;
      return (
        <HandleWithHover
          key={handleId}
          type="source"
          position={Position.Bottom}
          id={handleId}
          cstyle={{ left: 20 + 20 * richMessageSuggestionsLength + 20 * (i + 1) }}
          className="card-suggestion-handle"
          tooltip={fromTotalLengthToLabel(i)}
        />
      );
    });
  }, [data.message]);

  const calculateWidth = () => {
    let cardSuggestionsTotalLength = 0;
    if (data.message.rich_message && data.message.rich_message.cards) {
      data.message.rich_message.cards.forEach((card) => {
        cardSuggestionsTotalLength += card.suggestions?.length || 0;
      });
    }
    const richMessageSuggestionsLength = data.message.rich_message.suggestions?.length || 0;
    let gap = 20;
    if (richMessageSuggestionsLength == 0) {
      gap = 0;
    }
    const final = 20 + 10 * richMessageSuggestionsLength + 10 * cardSuggestionsTotalLength + gap;
    if (final >= 210) {
      return final;
    } else {
      return 210;
    }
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
      <div style={{ width: calculateWidth() + 'px' }}>
        {invisibleTargetHandleRenderer()}

        <Handle
          type="target"
          position={Position.Top}
          style={{ background: '#555' }}
          onConnect={(params) => console.log('handle onConnect', params)}
          isConnectable={isConnectable}
        />
        <MessageTypeIcon type="rich_card" />
        <textarea readOnly={true} id={'nodeDescription'}>
          {data['label']}
        </textarea>
        <MessageComponent
          message={data.message}
          designMetadata={data.designMetadata}
          suggestionCallback={function () {
            console.log('ok');
          }}
        />
        <HandleWithHover
          type="source"
          position={Position.Bottom}
          id="default_0"
          cstyle={{ left: 10 }}
          className="default-handle"
          tooltip="Text follow up"
        />
        {handles}
        {cardHandles}
      </div>
      {data.designMetadata &&
        data.designMetadata['show_id'] &&
        (data.designMetadata['show_id'] == true || data.designMetadata['show_id'] == 'true') && (
          <MobucksIdLabel position="bottom" flow_id={data.message.flow} />
        )}
    </>
  );
});

export default RichCardNode;
