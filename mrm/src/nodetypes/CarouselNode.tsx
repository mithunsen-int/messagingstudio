import React, { FC, memo, useMemo, useEffect, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import './CarouselNode.scss'
import './RichCardNode.scss'
import { MessageTypeIcon } from '@/components/MessageTypeIcon';
import { MessageComponent } from '@/components/MessageComponent';
import { HandleWithHover } from './HandleWithHover';
import { MobucksIdLabel } from '@/components/MobucksIdLabel';
import {Message} from "@/utils/types.tsx";

interface CarouselNodeProps {
  data: {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    message: Message;
    designMetadata: Record<string, string>;
    label: string;
  };
  isConnectable: boolean;
}

const CarouselNode: FC<CarouselNodeProps> = memo(({ data, isConnectable }) => {
  const [hoverStates, setHoverStates] = useState<boolean[]>([]);
  const handles = useMemo(() => {

    // Get the length of message.rich_message.suggestions
    const richMessageSuggestionsLength = data.message.rich_message.suggestions?.length || 0;

    const fromTotalLengthToLabel = (length: number) => {
      //get a total length and return the label string of that choice, if any. otherwise return the id
      let index = 0;
      if (data.message.rich_message && data.message.rich_message.suggestions) {
        for (const suggestion of data.message.rich_message.suggestions) {
          if (index === length) {
            return suggestion.text
          }
          index++;
        }
      }
      return "No suggestion found for given length";
    }

    const fromTotalLengthToSuggestion = (length: number) => {
      //get a total length and return the suggestion object of that choice, if any. otherwise return null
      let index = 0;
      if (data.message.rich_message && data.message.rich_message.suggestions) {
        for (const suggestion of data.message.rich_message.suggestions) {
          if (index === length) {
            return suggestion
          }
          index++;
        }
      }
      return null;
    }
    // Function to update the hover state of a specific handle
    const setHoverState = (index: number, state: boolean) => {
      //this crashes if the index is out of bounds
      if (index >= richMessageSuggestionsLength) {
        return;
      }
      setHoverStates(prev => {
        const newStates = [...prev];
        newStates[index] = state;
        return newStates;
      });
    };

    // Render a list of handles based on the total number
    return Array.from({ length: richMessageSuggestionsLength }, (_, i) => {
      const handleId = `suggestion_${i}`;
      return (
        <span
          key={handleId}
          onMouseEnter={() => setHoverState(i, true)}
          onMouseLeave={() => setHoverState(i, false)}
        >
        {hoverStates[i] && data.designMetadata && data.designMetadata["show_id"] && data.designMetadata["show_id"] == "true" && (
            <MobucksIdLabel position="top" flow_id={data.message.flow} suggestion_text={fromTotalLengthToLabel(i)} edge_id={fromTotalLengthToSuggestion(i)?.edge_id} id_type="postback_id" />
        )}
        <HandleWithHover
          key={handleId}
          type="source"
          position={Position.Bottom}
          id={handleId}
          cstyle={{ left: 10 + (20 * (i+1)) }}
          className="suggestion-handle"
          tooltip={fromTotalLengthToLabel(i)}
        />
        </span>
      );
    });
  }, [data.message, hoverStates]);

  const cardHandles = useMemo(() => {
    let cardSuggestionsTotalLength = 0;
    if (data.message.rich_message && data.message.rich_message.cards) {
      data.message.rich_message.cards.forEach(card => {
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
                return suggestion.text
              }
              index++;
            }
          }
        }
      }
      return "No suggestion found for given length";
    }

    // Render a list of handles based on the total number
    return Array.from({ length: cardSuggestionsTotalLength }, (_, i) => {
      const handleId = `card_${i}`;
      return (
        <HandleWithHover
          key={handleId}
          type="source"
          position={Position.Bottom}
          id={handleId}
          cstyle={{ left: 20 + 20*richMessageSuggestionsLength + (20 * (i+1)) }}
          className="card-suggestion-handle"
          tooltip={fromTotalLengthToLabel(i)}
        />
      );
    });
  }, [data.message]);

  const calculateWidth = () => {
    let cardSuggestionsTotalLength = 0;
    if (data.message.rich_message && data.message.rich_message.cards) {
      data.message.rich_message.cards.forEach(card => {
        cardSuggestionsTotalLength += card.suggestions?.length || 0;
      });
    }
    const richMessageSuggestionsLength = data.message.rich_message.suggestions?.length || 0;
    let gap = 20;
    if (richMessageSuggestionsLength == 0) {
      gap = 0;
    }
    const final_suggestions = 20 + 10*richMessageSuggestionsLength + 10*cardSuggestionsTotalLength + gap;
    let width_carousel = 210
    if (data.message.rich_message && data.message.rich_message.cards && data.message.rich_message.cards.length > 1) {
      width_carousel = (data.message.rich_message.cards.length * 210) + 40
    }
    let final = final_suggestions;
    if (width_carousel > final) {
      final = width_carousel
    }
    if (final >= 70) {
      return final;
    } else {
      return 70;
    }
  }

  return (
    <>
    <div style={{width: calculateWidth()+'px'}}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: '#555' }}
        onConnect={(params) => console.log('handle onConnect', params)}
        isConnectable={isConnectable}
      />
      <MessageTypeIcon type='carousel' />
      <div className="nodelabel">{data.label}</div>
      <MessageComponent designMetadata={data.designMetadata} message={data.message} suggestionCallback={function() {console.log("ok")}} />
      <HandleWithHover
          type="source"
          position={Position.Bottom}
          id="default_0"
          cstyle={{ left: 10 }}
          className="default-handle"
          tooltip='Text follow up'
        />
      {handles}
      {cardHandles}
    </div>
    {data.designMetadata && data.designMetadata["show_id"] && (data.designMetadata["show_id"] == "true")  && (
        <MobucksIdLabel position="bottom" flow_id={data.message.flow} />
    )}
    </>
  );
});

export default CarouselNode;
