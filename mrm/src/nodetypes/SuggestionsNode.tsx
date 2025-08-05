import React, { FC, memo, useMemo, useEffect, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import './SuggestionsNode.scss'
import { MessageTypeIcon } from '@/components/MessageTypeIcon';
import { Message } from '@/utils/types';
import { HandleWithHover } from './HandleWithHover';
import { MobucksIdLabel } from '@/components/MobucksIdLabel';

interface SuggestionsNodeProps {
  data: {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    handleCount: number;
    message: Message;
    designMetadata: Record<string, string> | {};
  };
  isConnectable: boolean;
}

const SuggestionsNode: FC<SuggestionsNodeProps> = memo(({ data, isConnectable }) => {
  const handles = useMemo(() => {
    // Get the length of message.rich_message.suggestions
    const richMessageSuggestionsLength = data.message.rich_message.suggestions?.length || 0;

    const fromTotalLengthToLabel = (length: number) => {
      //get a total length and return the label string of that choice, if any. otherwise return the id
      let index = 0;
      if (data.message.rich_message && data.message.rich_message.suggestions) {
        for (let suggestion of data.message.rich_message.suggestions) {
          if (index === length) {
            return suggestion.text
          }
          index++;
        }
      }
      return "No suggestion found for given length";
    }

    // Render a list of handles based on the total number
    return Array.from({ length: richMessageSuggestionsLength }, (x, i) => {
      const handleId = `suggestion_${i}`;
      return (
        <HandleWithHover
          key={handleId}
          type="source"
          position={Position.Bottom}
          id={handleId}
          cstyle={{ left: 10 + (20 * (i+1)) }}
          className='suggestion-handle'
          tooltip={fromTotalLengthToLabel(i)}
        />
      );
    });
  }, [data.message]);

  const calculateWidth = () => {
    const richMessageSuggestionsLength = data.message.rich_message.suggestions?.length || 0;
    const minWidth = 60;
    if (minWidth > (20 + 10*richMessageSuggestionsLength)) {
      return 'auto';
    }
    return (30 + 10*(richMessageSuggestionsLength+1)).toString() + 'px';
  }

  return (
    <>
    <div style={{width: calculateWidth()}}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: '#555' }}
        onConnect={(params) => console.log('handle onConnect', params)}
        isConnectable={isConnectable}
      />
      <MessageTypeIcon type='suggestions' />
      <textarea readOnly={true} id={'nodeDescription'}>{data["label"]}</textarea>
      <HandleWithHover
          type="source"
          position={Position.Bottom}
          id="default_0"
          cstyle={{ left: 10 }}
          className="default-handle"
          tooltip='Text follow up'
        />
      {handles}
    </div>
    {data.designMetadata && data.designMetadata["show_id"] && (data.designMetadata["show_id"] == true || data.designMetadata["show_id"] == "true")  && (
        <MobucksIdLabel position="bottomfar" flow_id={data.message.flow} />
    )}
    </>
  );
});

export default SuggestionsNode;
