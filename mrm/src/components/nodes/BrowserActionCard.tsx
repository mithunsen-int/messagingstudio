import { Input } from '@/components/ui/input.tsx';
import { Suggestion } from '@/utils/types.tsx';
import { useEffect, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';

const BrowserActionCard = ({ handleSuggestion, suggestionData, suggestionsIndex, cardIndex }) => {
  const [suggestion, setSuggestion] = useState<Suggestion>(suggestionData); // State to manage additional cards
  const [saving, setSaving] = useState(false);
  const webviewOptions = ['TALL', 'HALF', 'FULL'];
  const [webviewViewMode, setWebviewViewMode] = useState(
    suggestion.type_meta['webviewViewMode'] ?? null,
  );

  useEffect(() => {
    if (
      !suggestion ||
      !suggestion.id ||
      !suggestion.type_meta ||
      !suggestion.text ||
      !suggestion.type_meta['url']
    ) {
      return;
    }

    setSaving(true);
    const timer = setTimeout(() => {
      if (suggestion != suggestionData && suggestion.id) {
        handleSuggestion(suggestion, suggestionsIndex, cardIndex);
      }
      setSaving(false);
    }, 2000);

    return () => clearTimeout(timer); // Cleanup to prevent multiple requests
  }, [suggestion]);

  const handleMessage = (e) => {
    if (e.target.id == 'browserActionTitle') {
      setSuggestion((prev) => ({
        ...prev,
        text: e.target.value,
        type: 'urlAction',
      }));
    }
    if (e.target.id == 'browserActionUrl') {
      setSuggestion((prev) => ({
        ...prev,
        type_meta: { ...prev.type_meta, url: e.target.value },
      }));
    }
    if (e.target.id == 'browserActionDescription') {
      setSuggestion((prev) => ({
        ...prev,
        type_meta: { ...prev.type_meta, description: e.target.value },
      }));
    }
    /* if (e.target.id == 'browserActionApplication') {
      setSuggestion((prev) => ({
        ...prev,
        type_meta: { ...prev.type_meta, application: e.target.value },
      }));
    } */
  };

  const handleWebviewChange = (value) => {
    setWebviewViewMode(value);
    setSuggestion((prev) => ({
      ...prev,
      type_meta: { ...prev.type_meta, webviewViewMode: value, application: 'WEBVIEW' },
    }));
  };

  return (
    <div className=" flex-1 pb-3">
      <div className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">
        Webview Height*
      </div>
      <Select value={webviewViewMode} onValueChange={handleWebviewChange}>
        <SelectTrigger className="w-full border border-gray-300 rounded-md">
          <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent>
          {webviewOptions.map((item, index) => (
            <SelectItem key={index} value={item}>
              <div className="flex items-center space-x-2">
                <span>{item.charAt(0).toUpperCase() + item.slice(1).toLowerCase()}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">Title*</div>
      <Input
        className="border border-slate-300 text-sm font-normal w-full leading-tight"
        id="browserActionTitle"
        name="browserActionTitle"
        placeholder="Action title here"
        value={suggestion?.text ?? ''}
        onChange={handleMessage}
      />
      <div className="flex items-center space-x-2">
        <div className="flex-1">
          <div className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">URL*</div>
          <Input
            className="border border-slate-300 text-sm font-normal w-full leading-tight"
            id="browserActionUrl"
            placeholder="https://"
            value={suggestion.type_meta['url'] ?? ''}
            onChange={handleMessage}
          />

          <div className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">
            Description
          </div>
          <Textarea
            rows={3}
            className=" text-sm font-normal leading-tight"
            id="browserActionDescription"
            placeholder="Describe your browser action here..."
            value={suggestion.type_meta['description'] ?? ''}
            onChange={handleMessage}
          />
          {/* <div className="text-slate-900 text-sm font-medium leading-tight pt-3 pb-1.5">
            Application
          </div>
          <Input
            className="border border-slate-300 text-sm font-normal w-full leading-tight"
            id="browserActionApplication"
            placeholder="Chrome, Safari, Firefox etc.."
            value={suggestion.type_meta['application'] ?? ''}
            onChange={handleMessage}
          /> */}
        </div>
      </div>
    </div>
  );
};

export default BrowserActionCard;
