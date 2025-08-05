import axios, { AxiosResponse } from 'axios';
import {Exception} from "sass-embedded";

export interface ApiError {
    json: object;
    noConnection?: boolean;
    _id?: string;
}

export class MobucksApi {

    static mobucksClient = axios.create({
        baseURL: process.env.NODE_ENV=='production'?'https://rcs.mbks.io/services':'http://localhost:8082/services',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, text/plain, */*',
            'Access-Control-Allow-Origin': '*',
        },
        withCredentials: true // Enable sending cookies
    });

    static mobucksDemonstratorClient = axios.create({
        baseURL: process.env.NODE_ENV=='production'?'https://dm.mbks.io':'https://dm.mbks.io',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, text/plain, */*',

        },
        withCredentials: false // Enable sending cookies
    });

    static async addRcsAssetToMobucks(
        name: string | undefined,
        clientId: string | 155,
        conversationId: string | undefined,
    ): Promise<AxiosResponse<any> | ApiError> {

        try {
            console.warn("Sending mobucks request")
            const response = await MobucksApi.mobucksClient.get(`/rmStudioParse`, {
                params: {
                    name: name,
                    client_id: clientId,
                    conversation_id: conversationId,
                    env:import.meta.env.MODE
                }
            });
            if (response.status > 300) {
                throw response;
            }
            return response;
        } catch (error) {
           return Promise.reject(error);
        }
    }

    static async sendRcsTestMessage(
        serviceId: number,
        msisdn: string,
        assetId: number,
        agentId: string
    ): Promise<AxiosResponse<any> | ApiError> {

        try {
            const response = await MobucksApi.mobucksDemonstratorClient.post(`/sendTestRmStudio`, {
                    serviceId,
                    msisdn,
                    assetId,
                    agentId
            });

            if (response.status > 300) {
                throw response;
            }
            return response;
        } catch (error : any) {
            let a : ApiError = { json: error.response.data, noConnection: false };
            throw a;
        }
    }


}
