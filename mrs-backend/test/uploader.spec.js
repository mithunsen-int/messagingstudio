"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const uploader_1 = require("../src/lib/uploader");
describe('StorageManager', () => {
    it('should upload a file to Google Cloud Storage', () => __awaiter(void 0, void 0, void 0, function* () {
        // The path to the file you want to upload
        const filePath = './public/test2.txt';
        // This function should handle the logic for uploading a file
        const uploader = new uploader_1.Uploader();
        const fileURL = yield uploader.upload(filePath);
        console.log(fileURL);
        // // You can then make assertions
        (0, chai_1.expect)(fileURL).to.be.a('string');
    }));
});
