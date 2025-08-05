import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info, Upload, X } from 'lucide-react';

import { CampaignUI } from '@/features/campaigns/types/campaign.types';
import { AudienceService } from '@/services/audienceService';

const AudienceSetupSchema = z.object({
  type: z.enum(['file', 'manual', 'previous']),
  file: z.instanceof(File).optional(),
  manual: z.array(z.string()).optional(),
  previous: z.string().optional(),
});

type FormData = z.infer<typeof AudienceSetupSchema>;

interface StepProps {
  onNext: () => void;
  onBack?: () => void;
  onSubmit: (data: Partial<CampaignUI>) => void;
  campaign: Partial<CampaignUI>;
}

const AudienceSetupStep: React.FC<StepProps> = ({ campaign, onNext, onBack, onSubmit }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setValue, watch, reset } = useForm<FormData>({
    resolver: zodResolver(AudienceSetupSchema),
    defaultValues: {
      type: campaign.audience?.type || undefined,
      file: campaign.audience?.file || undefined,
      manual: campaign.audience?.manual || [],
      previous: campaign.audience?.previous || '',
    },
  });

  const [activeSource, setActiveSource] = useState<'file' | 'manual' | 'previous' | null>(
    campaign.audience?.type || null,
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(campaign.audience?.file || null);
  const [numbersList, setNumbersList] = useState<string>(
    campaign.audience?.manual?.join('\n') || '',
  );
  const [selectedListId, setSelectedListId] = useState<string>(campaign.audience?.previous || '');
  const [previousLists, setPreviousLists] = useState<{ _id: string; name: string }[]>([]);

  const values = watch();

  // Fetch previous lists
  useEffect(() => {
    const fetchPreviousLists = async () => {
      try {
        const response = await AudienceService.getInstance().getPreviousLists();
        setPreviousLists(response);
      } catch (error) {
        console.error('Failed to fetch previous lists:', error);
      }
    };

    fetchPreviousLists();
  }, []);

  // File upload handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      setActiveSource('file');
      setValue('type', 'file');
      setValue('file', file);

      // Clear other sources
      setNumbersList('');
      setSelectedListId('');
      setValue('manual', []);
      setValue('previous', '');
    }
  };

  // Manual input handler
  const handleNumbersChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNumbersList(value);

    if (value.trim()) {
      setActiveSource('manual');
      setValue('type', 'manual');
      setValue(
        'manual',
        value.split(/[\n,]/).filter((n) => n.trim()),
      );

      // Clear other sources
      setSelectedFile(null);
      setSelectedListId('');
      setValue('file', undefined);
      setValue('previous', '');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } else {
      setActiveSource(null);
      setValue('type', undefined);
      setValue('manual', []);
    }
  };

  // Previous list selection handler
  const handleListSelection = (value: string) => {
    if (value) {
      setSelectedListId(value);
      setActiveSource('previous');
      setValue('type', 'previous');
      setValue('previous', value);

      // Clear other sources
      setSelectedFile(null);
      setNumbersList('');
      setValue('file', undefined);
      setValue('manual', []);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } else {
      setSelectedListId('');
      setActiveSource(null);
      setValue('type', undefined);
      setValue('previous', '');
    }
  };

  // Reset handlers
  const resetFile = () => {
    setSelectedFile(null);
    setActiveSource(null);
    setValue('type', undefined);
    setValue('file', undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const resetNumbersList = () => {
    setNumbersList('');
    setActiveSource(null);
    setValue('type', undefined);
    setValue('manual', []);
  };

  const resetListSelection = () => {
    setSelectedListId('');
    setActiveSource(null);
    setValue('type', undefined);
    setValue('previous', '');
  };

  // Handle form submission
  const handleNext = () => {
    const audience = {
      type: values.type,
      file: values.file,
      manual: values.manual,
      previous: values.previous,
    };

    onSubmit({ audience });
    onNext();
  };

  // Determine if Next button should be disabled
  const isNextDisabled =
    !activeSource ||
    (activeSource === 'file' && !selectedFile) ||
    (activeSource === 'manual' && !numbersList.trim()) ||
    (activeSource === 'previous' && !selectedListId);

  // Determine UI classes based on active source
  const getStyleClasses = (elementSource: 'file' | 'manual' | 'previous') => {
    if (activeSource === elementSource) {
      return 'bg-blue-50 border-2 border-blue-200';
    } else if (activeSource && activeSource !== elementSource) {
      return 'bg-gray-50 opacity-50';
    } else {
      return elementSource === 'file' ? 'bg-gray-100' : 'bg-white border border-gray-200';
    }
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      {/* Upload Area */}
      <div
        className={`${getStyleClasses(
          'file',
        )} rounded-md py-10 px-4 flex justify-center items-center text-center relative transition-all cursor-pointer`}
        onClick={() =>
          !activeSource || activeSource === 'file' ? fileInputRef.current?.click() : null
        }
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".csv,.xlsx,.numbers,.txt"
          disabled={activeSource !== null && activeSource !== 'file'}
        />
        <div>
          <div className="inline-flex justify-center items-center mb-2">
            <Upload
              className={`h-6 w-6 ${activeSource === 'file' ? 'text-blue-600' : 'text-gray-700'}`}
            />
          </div>
          {selectedFile ? (
            <p className="text-sm text-blue-700 font-medium m-0">{selectedFile.name}</p>
          ) : (
            <>
              <p className="text-sm text-gray-600 m-0">Upload .csv, .xlsx, .numbers, .txt files.</p>
              <p className="text-sm text-gray-500 m-0">We will parse the data for you.</p>
            </>
          )}
        </div>
        {selectedFile && (
          <button
            type="button"
            className="absolute right-2 top-2 rounded-full p-1 bg-white border border-gray-200 hover:bg-gray-100"
            onClick={(e) => {
              e.stopPropagation();
              resetFile();
            }}
            aria-label="Clear file selection"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Paste List of Numbers */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="numbers-list">Paste List of Numbers*</Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger className="ml-1">
                <Info className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Add comma-separated or line-by-line list of phone numbers</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="relative">
          <Textarea
            id="numbers-list"
            placeholder="Enter phone numbers, separated by commas or new lines"
            value={numbersList}
            onChange={handleNumbersChange}
            className={`min-h-32 ${getStyleClasses('manual')}`}
            disabled={activeSource !== null && activeSource !== 'manual'}
          />
          {numbersList && (
            <button
              type="button"
              className="absolute right-2 top-2 rounded-full p-1 bg-white border border-gray-200 hover:bg-gray-100"
              onClick={resetNumbersList}
              aria-label="Clear numbers"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Select Previous List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="previous-list">Or Select Previous List*</Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger className="ml-1">
                <Info className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Choose from your previous audience lists</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="relative">
          <Select
            value={selectedListId}
            onValueChange={handleListSelection}
            disabled={activeSource !== null && activeSource !== 'previous'}
          >
            <SelectTrigger id="previous-list" className={getStyleClasses('previous')}>
              <SelectValue placeholder="Select a previously used list" />
            </SelectTrigger>
            <SelectContent>
              {previousLists.map((list) => (
                <SelectItem key={list._id} value={list._id}>
                  {list.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedListId && (
            <div
              className="absolute right-8 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-gray-100 cursor-pointer z-10"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                resetListSelection();
              }}
              aria-label="Clear selection"
            >
              <X size={16} />
            </div>
          )}
        </div>
      </div>

      <Separator className="my-3" />

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        {onBack && (
          <Button type="button" variant="outline" onClick={onBack}>
            ← Back
          </Button>
        )}
        <Button type="button" onClick={handleNext} disabled={isNextDisabled} className="ml-auto">
          Next →
        </Button>
      </div>
    </div>
  );
};

export default AudienceSetupStep;
