import React, { FC, memo, useMemo, useEffect, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import './UserNode.scss'
import { MessageTypeIcon } from '@/components/MessageTypeIcon';
import { HandleWithHover } from './HandleWithHover';
import { MobucksIdLabel } from '@/components/MobucksIdLabel';

interface UserNodeProps {
  data: {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    designMetadata: Record<string, string> | {};
  };
  isConnectable: boolean;
}

const UserNode: FC<UserNodeProps> = memo(({ data, isConnectable }) => {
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
        id="user_0"
        isConnectable={isConnectable}
        className="text-handle"
        tooltip='Text follow up'
      />
      {data.designMetadata && data.designMetadata["show_id"] && (data.designMetadata["show_id"] == true || data.designMetadata["show_id"] == "true")  && (
        <MobucksIdLabel position="bottomfar" flow_id={data["message"].flow} />
      )}
    </div>
    </>
  );
});

export default UserNode;
