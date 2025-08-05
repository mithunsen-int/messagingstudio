import {Input} from "@/components/ui/input.tsx";
import React, {useEffect, useRef, useState} from "react";
import {Suggestion} from "@/utils/types.tsx";

const  ChipsActionCard = ({handleSuggestion,suggestionData,suggestionsIndex,cardIndex})=>{
    const [suggestion, setSuggestion] = useState<Suggestion>(suggestionData); // State to manage additional cards
    const [saving, setSaving] = useState(false);
    const inputRef = useRef(null);

    useEffect(() => {
        const inputTimer = setTimeout(() => {
        if (inputRef && inputRef.current){
            handleBlur(inputRef.current.value);
        }
        }, 15000);

        if (!suggestion || !suggestion.id || !suggestion.text) {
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
        inputRef.current.classList.remove("border-red-500", "placeholder:text-red-500");
        if (e.target.id=="chipsActionId"){
            setSuggestion(((prev) => ({
                ...prev,
                text: e.target.value,
                type:"default"
            })))
        }

    }

    const handleBlur = (value) => {
        if (value.trim() === "") {
            inputRef.current.classList.remove("border-slate-300"); // If valid → Default border
            inputRef.current.classList.add("border-red-500","placeholder:text-red-500"); // If empty → Red border
        } else {
            inputRef.current.classList.remove("border-red-500","placeholder:text-red-500");
            inputRef.current.classList.add("border-slate-300"); // If valid → Default border
        }
    };

    return(
    <div className=" flex-1 ">
        <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">
            Title*
        </div>
        <Input
            ref={inputRef}
            className="border-1 text-sm font-normal w-full leading-tight"
            id="chipsActionId"
            maxLength={25}
            placeholder="Action title here"
            value={suggestion?.text ?? ""}
            onChange={handleMessage}
            onBlur={(e)=> handleBlur(e.target.value)}
        />
    </div>

)
}

export default ChipsActionCard;
