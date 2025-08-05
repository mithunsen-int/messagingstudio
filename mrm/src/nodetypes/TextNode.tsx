import React, { FC, memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import './TextNode.scss'
import { MessageTypeIcon } from '@/components/MessageTypeIcon';
import { HandleWithHover } from './HandleWithHover';
import { MobucksIdLabel } from '@/components/MobucksIdLabel';

interface TextNodeProps {
  data: {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    designMetadata: Record<string, string> | {};
  };
  isConnectable: boolean;
}

const TextNode: FC<TextNodeProps> = memo(({ data, isConnectable }) => {
  return (
    <>
    <div>
      <Handle
        type="target"
        position={Position.Top}
        onConnect={(params) => console.log('handle onConnect', params)}
        isConnectable={isConnectable}
      />
      <MessageTypeIcon type='text' />
      <textarea readOnly={true} id={'nodeDescription'}>{data["label"]}</textarea>
      <HandleWithHover
        type="source"
        position={Position.Bottom}
        id="text_0"
        isConnectable={isConnectable}
        className="text-handle"
        tooltip='Text follow up'
      />
    </div>
    {data.designMetadata && data.designMetadata["show_id"] && (data.designMetadata["show_id"] == true || data.designMetadata["show_id"] == "true")  && (
        <MobucksIdLabel position="bottomfar" flow_id={data["message"].flow} />
    )}
    </>
  );
});

export default TextNode;
