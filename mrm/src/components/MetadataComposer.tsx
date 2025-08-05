import React, { ChangeEvent, useState } from 'react';
import { Form, FormLabel } from 'react-bootstrap';
// import DatePicker from 'react-datepicker';
// import "react-datepicker/dist/react-datepicker.css";
import { MetadataField } from '@/utils/types'

  interface MetadataComposerProps {
    fields: MetadataField[];
    initial_metadata?: Record<string, string>;
    onMetadataChange?: (metadata: Record<string, string>) => void;
  }

export const MetadataComposer: React.FC<MetadataComposerProps> = ({ fields, onMetadataChange, initial_metadata }) => {
    // Initialize the state with an empty string for each field
    const initialMetadataState = fields.reduce((acc, field) => {
    acc[field.name] = initial_metadata && initial_metadata[field.name] !== undefined ? initial_metadata[field.name] : '';
      return acc;
  }, {} as Record<string, string>);

    const [metadata, setMetadata] = useState(initialMetadataState);

    const handleInputChange = (name: string) => (event: ChangeEvent<HTMLInputElement>) => {
      const newMetadata = {
        ...metadata,
        [name]: event.target.value,
      };
      setMetadata(newMetadata);

      if (onMetadataChange) {
        onMetadataChange(newMetadata);
      }
    };

    const handleDateChange = (date: Date, name: string) => {
      console.log("new date")
      console.log(date.toISOString())
        const newMetadata = {
            ...metadata,
            [name]: date.toISOString(),
        };
        setMetadata(newMetadata);

        if (onMetadataChange) {
            onMetadataChange(newMetadata);
        }
    }

    return (
      <div>
        {fields.map((field) => (
          <div key={field.name}>
            <FormLabel>
              {field.name}
              {field.mandatory && '*'}
            </FormLabel>
            {(field.type == 'text' || field.type == 'number' || field.type == 'tel') && (
              <Form.Control
                type={field.type}
                required={field.mandatory}
                value={metadata[field.name]}
                onChange={handleInputChange(field.name)}
              />
            )}
            {(field.type == 'map') && (
              <>
              <Form.Control
                type='number'
                required={field.mandatory}
                value={metadata[field.name]}
                onChange={handleInputChange(field.name)}
              />
              <p className='subtitle'><a href='https://support.google.com/maps/answer/18539?hl=en&co=GENIE.Platform%3DDesktop/'>NOTE: Follow these instructions to fill in latitude and longitude</a></p>
              </>
            )}
            {/*{field.type == 'calendar' && (*/}
            {/*  // <DatePicker selected={new Date(Date.parse(metadata[field.name]))} onChange={(date: Date) => {handleDateChange(date, field.name)}} />*/}
            {/*)}*/}
            {field.type == 'boolean' && (
              <Form.Control as='select' required={field.mandatory} value={metadata[field.name] || 'false'} onChange={handleInputChange(field.name)}>
                <option value='true'>True</option>
                <option value='false'>False</option>
              </Form.Control>
            )}
          </div>
        ))}
        <br/>
      </div>
    );
  };
