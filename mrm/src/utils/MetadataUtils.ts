import {Message} from "./types.tsx";

export type MetadataSpecs = {
    key: string;
    placeholder: string;
    type: string; //text, as so on
    help_url: string | undefined;
    mandatory: boolean;
    maxLenght: number;
}
export class MetadataUtils {

    static getMetadataForMessage = (message: Message ): MetadataSpecs[] => {
        //Given a message, returns an array of mandatory metadataspecs
        //if no mandatory field is needed, returns an empty array
        var final: MetadataSpecs[] = []
        if (message.type == 'text' && message.from_bot == false) {
            const text_with_variables: MetadataSpecs = {
                key: 'text_with_variables',
                placeholder: 'Enter the name of the text variable expressed by the user',
                type: 'text',
                mandatory: true,
                maxLenght: 100,
                help_url: "https://docs.new"
            }
            final.push(text_with_variables);
        }
        return final;
    }

    static designMetadataFields = () => {
        return [
            {
            'type':'boolean',
            'mandatory':true,
            'name':'show_id',
            },
        ] as any;
    }
}
