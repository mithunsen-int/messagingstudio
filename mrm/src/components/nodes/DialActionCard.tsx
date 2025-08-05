import {Input} from "@/components/ui/input.tsx";
import React, {useEffect, useState} from "react";
import {Textarea} from "@/components/ui/textarea.tsx";
import {Suggestion} from "@/utils/types.tsx";

const  DialActionCard = ({handleSuggestion,suggestionData,suggestionsIndex,cardIndex})=>{
    const [suggestion, setSuggestion] = useState<Suggestion>(suggestionData); // State to manage additional cards
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!suggestion || !suggestion.id || !suggestion.type_meta || !suggestion.text || !suggestion.type_meta["phoneNumber"] ) {
            return
        }

        setSaving(true);
        const timer = setTimeout(() => {

            if (suggestion!=suggestionData && suggestion.id ){

                handleSuggestion(suggestion,suggestionsIndex,cardIndex)
            }
            setSaving(false);
        }, 2000);

        return () => clearTimeout(timer); // Cleanup to prevent multiple requests
    }, [suggestion]);


    const    handleMessage   = (e) => {
        if (e.target.id=="DialActionTitle"){
            setSuggestion(((prev) => ({
                ...prev,
                text: e.target.value,
                type:"dialerAction"
            })))
        }
        if (e.target.id=="DialActionPhone"){
            setSuggestion(((prev) => ({
                ...prev,
                type:"dialerAction",
                type_meta:
                    {...prev.type_meta, phoneNumber:e.target.value}
            })))
        }
    }
    return (
        <div className=" flex-1 ">
            <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">
                Title*
            </div>
            <Input
                className="border border-slate-300 text-sm font-normal w-full leading-tight"
                id="DialActionTitle"
                placeholder="Action title here"
                value={suggestion?.text ?? ""}
                onChange={handleMessage}
            />
            <div className="flex items-center space-x-2">
                <div className="flex-1">

                    <div
                        className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">
                        Phone*
                    </div>
                    <Input
                        className="border border-slate-300 text-sm font-normal w-full leading-tight"
                        id="DialActionPhone"
                        type="tel"
                        placeholder="+++"
                        value={suggestion.type_meta["phoneNumber"] ?? ""}
                        onChange={handleMessage}
                    />
                </div>
            </div>
        </div>

    )
}

export default DialActionCard;
