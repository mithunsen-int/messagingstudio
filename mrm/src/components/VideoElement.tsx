import { UploadedImage } from '@/utils/types';
import React, { useState } from 'react';

interface VideoElementProps {
    image: UploadedImage,
    className?: string,
}

// ValidatedFormControl component
export const VideoElement = ( props : VideoElementProps) => {
    const [muted, setMuted] = useState(true);
    return(
    <>
        <video loop autoPlay muted={muted} className={props.className ?? ""} onClick={() => setMuted(!muted)}>
            <source src={props.image.url} type={props.image.content_type} />
            Your browser does not support the video tag.
        </video>
    </>
    )
}
