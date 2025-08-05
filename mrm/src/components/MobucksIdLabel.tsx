import React, { useEffect } from 'react';
import './MobucksIdLabel.scss'
import { MrsApi } from '@/utils/MrsApi';

interface MobucksIdLabelProps {
    flow_id: string;
    edge_id?: string;
    suggestion_text?: string;
    position: string;
    id_type?: string;
}

export const MobucksIdLabel = (props: MobucksIdLabelProps) => {
    const [id, setId] = React.useState('Loading')
    const [idtypetoshow, setIdTypeToShow] = React.useState(props.id_type || 'id')

    useEffect(() => {
        load()
    }, [props.flow_id, props.edge_id, props.suggestion_text]);

    const load = async () => {
        const id_response = await MrsApi.getMobucksId(props.flow_id, props.edge_id, props.suggestion_text)
        if (!id_response || !id_response["id"]) {
            throw new Error("No id returned")
        }
        setId(id_response["id"][idtypetoshow])
    }

    return (
        <div className={`mobucks-id-label ${props.position}`}>
            <p>{id}</p>
        </div>
    )
}
