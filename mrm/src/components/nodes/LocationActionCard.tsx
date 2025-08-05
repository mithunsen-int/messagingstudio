import {Input} from "@/components/ui/input.tsx";
import React, {useEffect, useState} from "react";
import {Textarea} from "@/components/ui/textarea.tsx";
import {Suggestion} from "@/utils/types.tsx";

const  LocationActionCard = ({handleSuggestion,suggestionData,suggestionsIndex,cardIndex})=>{
    const [suggestion, setSuggestion] = useState<Suggestion>(suggestionData); // State to manage additional cards
    const [saving, setSaving] = useState(false);


    useEffect(() => {

        if (!suggestion || !suggestion.id || !suggestion.type_meta || !suggestion.text || !suggestion.type_meta["latitude"] || !suggestion.type_meta["longitude"] || !suggestion.type_meta["label"] ) {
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
        if (e.target.id=="titleLocationAction"){
            setSuggestion(((prev) => ({
                ...prev,
                text: e.target.value,
                type:"mapAction"
            })))
        }
        if (e.target.id=="latitudeLocationAction"){
            setSuggestion(((prev) => ({
                ...prev,
                type_meta:
                    {...prev.type_meta, latitude:e.target.value}
            })))
        }
        if (e.target.id=="longitudeLocationAction"){
            setSuggestion(((prev) => ({
                ...prev,
                type_meta:
                    {...prev.type_meta, longitude:e.target.value}
            })))
        }
        if (e.target.id=="labelLocationAction"){
            setSuggestion(((prev) => ({
                ...prev,
                type_meta:
                    {...prev.type_meta, label:e.target.value}
            })))
        }
    }


    return(
    <div className=" flex-1 ">
        <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">
            Title*
        </div>
        <Input
            className="border border-slate-300 text-sm font-normal w-full leading-tight"
            id="titleLocationAction"
            placeholder="Action title here"
            value={suggestion?.text ?? ""}
            onChange={handleMessage}
        />
        <div className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">
            Latitude
        </div>
        <Input
            className="border border-slate-300 text-sm font-normal w-full leading-tight"
            id="latitudeLocationAction"
            type="map"
            placeholder="0°..."
            value={suggestion?.type_meta["latitude"] ?? 0}
            onChange={handleMessage}
        />
        <div className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">
            Longitude
        </div>
        <Input
            className="border border-slate-300 text-sm font-normal w-full  leading-tight"
            id="longitudeLocationAction"
            type="map"
            placeholder="0°..."
            value={suggestion?.type_meta["longitude"] ?? 0}
            onChange={handleMessage}
        />
        <div className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">
            Label
        </div>
        <Input
            className="border border-slate-300 text-sm font-normal w-full leading-tight"
            id="labelLocationAction"
            placeholder="Your label here"
            value={suggestion?.type_meta["label"] ?? ""}
            onChange={handleMessage}
        />
    </div>

)
}

export default LocationActionCard;
