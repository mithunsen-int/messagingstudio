import './UploadedImagePreview.scss';
import { UploadedImage } from '@/utils/types';
import React, { useState } from 'react';

interface UploadedImagePreviewProps {
    image: UploadedImage,
    className?: string
}

// ValidatedFormControl component
export const UploadedImagePreview = ( props : UploadedImagePreviewProps) => {
    return(
    <>
        <div className={`${props.className} image-preview-container`}>
            {props.image.content_type.indexOf('image') > -1 ? 
                <img src={props.image.url} className={props.className ?? ""} /> : 
                <video loop autoPlay muted className={props.className ?? ""}>
                    <source src={props.image.url} type={props.image.content_type} />
                    Your browser does not support the video tag.
                </video>
            }
        </div>
    </>
    )
}
