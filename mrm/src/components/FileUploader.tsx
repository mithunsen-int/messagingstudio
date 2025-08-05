// FileUploader.tsx
import { useState, ChangeEvent, FormEvent } from 'react';
import { Form, Alert } from 'react-bootstrap';
import axios from 'axios';
import { UploadedImage } from '@/utils/types';
import { MrsApi } from '../utils/MrsApi';
import './FileUploader.scss';
import { RiLoader2Fill } from 'react-icons/ri';

interface FileUploaderProps {
  onUpload: (image: UploadedImage) => void;
}


export const FileUploader = (props : FileUploaderProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files ? event.target.files[0] : null);
    setTimeout(() => {
      if (event.target.files && event.target.files.length > 0) {
        onFormSubmit(undefined, event.target.files[0]);
      }
    }, 1000);
  };

  const onFormSubmit = async (event?: FormEvent<HTMLFormElement>, selectedfile : File | undefined = undefined) => {

    if (event) {
      event.preventDefault();
    }
    setUploading(true);
    let f = file;
    if (selectedfile) {
      f = selectedfile
    }
    if (!f) {
      setError('Please select a file to upload.');
      return;
    }
    const formData = new FormData();
    formData.append('file', f);

    setError(null);

    try {
        const client = axios.create({
            baseURL: MrsApi.baseUrl,
            headers: {
                'Content-Type': 'multipart/form-data',
                Accept: 'application/json, text/plain, */*'
            },
            withCredentials: true // Enable sending cookies
        });
      const response = await client.post('/upload', formData);
      setSuccess(true);
      props.onUpload(response.data);
    } catch (error) {
      console.error('Error uploading file:', error);
      setError('Error uploading file. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <Form.Group className="fileUploader">
        <Form.Control type="file" id="fileUploader" onChange={onFileChange} disabled={uploading} />
        {/* <Button disabled={uploading} onClick={onFormSubmit}>
        </Button> */}
        {` `}{uploading && <RiLoader2Fill />}
      </Form.Group>
      {success && <Alert variant="success">File uploaded successfully!</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
    </>
  );
};
