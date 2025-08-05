import React, { useState } from 'react';
import { Form } from 'react-bootstrap';

interface ValidatedFormControlProps {
    value: string | undefined;
    placeholder: string;
    onChange(text: string): void;
    maxLength: number;
    minLength?: number | 0;
    mandatory: boolean | false;
    type: string | 'text';
}

// ValidatedFormControl component
export const ValidatedFormControl = ( props : ValidatedFormControlProps) => {
    const [text, setText] = useState(props.value);
    const [error, setError] = useState(false);

    const handleChange = (e : any) => {
        const newText = e.target.value;
        setText(newText);

        if (newText.length > props.maxLength) {
            setError(true);
            props.onChange('');
        } else {
            setError(false);
            props.onChange(newText);
        }
    };

    return (
        <>
            <Form.Control
                className={error ? 'is-invalid' : ''}
                type="text"
                placeholder={props.placeholder}
                value={text}
                onChange={handleChange}
                required={props.mandatory}
            />
            {error && <div className="invalid-feedback">Cannot exceed {props.maxLength} characters.</div>}
        </>
    );
};
