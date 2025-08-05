import { expect } from 'chai';
import { Storage } from '@google-cloud/storage';
import { Uploader } from '../src/lib/uploader';

describe('StorageManager', () => {

    it('should upload a file to Google Cloud Storage', async () => {
        // The path to the file you want to upload
        const filePath = './public/test2.txt';

        // This function should handle the logic for uploading a file
        const uploader = new Uploader();
        const fileURL = await uploader.upload(filePath);
        console.log(fileURL);
        // // You can then make assertions
        expect(fileURL).to.be.a('string');
    });
});
