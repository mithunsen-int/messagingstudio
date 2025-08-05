import { Storage, Bucket } from '@google-cloud/storage';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables from .env file
const env = process.env.NODE_ENV || 'development';
switch (env) {
    case 'development':
        dotenv.config({ path: '.env.development' });
        break;
    case 'test':
        dotenv.config({ path: '.env.test' });
        break;
    case 'staging':
        dotenv.config({ path: '.env.staging' });
        break;
    case 'production':
        dotenv.config({ path: '.env.production' });
        break;
    default:
        throw new Error(`Unknown environment: ${env}`);
}

export class TempFileUploader {
    private storage: Storage;
    private projectId: string;

    constructor(
        projectId: string = process.env.PROJECT_ID || "",
        keyFilename: string = './../../otmgcloud-a4ca3a0837a1.json'
    ) {
        this.projectId = projectId;
        this.storage = new Storage({
            keyFilename: path.resolve(__dirname, keyFilename),
            projectId: this.projectId
        });

    }

    async upload(filePath: string, bucketName: string = ""): Promise<string> {
        if (bucketName == "") {
            bucketName = process.env.BUCKET_NAME ?? "";
        }
        const bucket = this.storage.bucket(bucketName);
        //add a random number to the file name to avoid overwriting
        const fileNameRandom = (Math.floor(Math.random() * 1000000)).toString() + path.basename(filePath)
        
        await bucket.upload(filePath, {
            destination: 'mobucksrm/temp/' + fileNameRandom,
        });

        const fileURL = `https://storage.googleapis.com/${bucketName}/mobucksrm/temp/${fileNameRandom}`;
        return fileURL;
    }

    async delete(filePath: string, bucketName: string = ""): Promise<void> {
        if (bucketName == "") {
            bucketName = process.env.BUCKET_NAME ?? "";
        }
        const bucket = this.storage.bucket(bucketName);
        const file = bucket.file(filePath);
        await file.delete();
    }
}