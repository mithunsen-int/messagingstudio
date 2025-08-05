import StepNavigation from '@/components/features/campaign/StepNavigation';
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
import { AudienceService } from '@/services/audienceService';
import { Info, Upload, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAudianceManualNumbers, useAudienceFileUpload } from '../hooks/useCampaign';
import { useCampaignStore } from '../store/campaignStore';

interface AudienceSetupStepProps {
  onNext: () => void;
  onBack: () => void;
  type: 'create' | 'edit';
}

type AudienceSourceType = 'file' | 'manual' | 'previous';

interface FileInfo {
  name: string;
  type: string;
  size: number;
}

const AudienceSetupStep: React.FC<AudienceSetupStepProps> = ({
  onNext,
  onBack,
  type = 'create',
}) => {
  const { campaign, audiencePreviousList, setStepData } = useCampaignStore();

  // Create a ref for file input element
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Track if we've initialized the component from campaign data
  const initializedRef = useRef<boolean>(false);

  // State for tracking which source is active
  const [activeSource, setActiveSource] = useState<AudienceSourceType | null>(null);

  // State for each source type
  const [selectedFile, setSelectedFile] = useState<File | null>(campaign?.audience?.file || null);
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [numbersList, setNumbersList] = useState<string>('');
  const [selectedListId, setSelectedListId] = useState<string>(campaign?.audience?._id ?? '');
  const [previousLists, setPreviousLists] = useState<{ _id: string; name: string }[]>([]);

  const audianceService = useMemo(() => AudienceService.getInstance(), []);
  const [isNextDisabled, setIsNextDisabled] = useState<boolean>(true);

  const { mutate: uploadAudienceFile } = useAudienceFileUpload();
  const { mutate: uploadManualNumbers } = useAudianceManualNumbers();

  useEffect(() => {
    if (campaign.audience) {
      setSelectedListId(campaign.audience._id);
      setActiveSource(campaign.audience.type);
    }
  }, [campaign]);

  // Initialize state based on campaign data
  useEffect(() => {
    if (initializedRef.current || !campaign.audience) {
      return;
    }

    if (campaign.audience.type === 'manual' && campaign.audience.manual?.length) {
      setNumbersList(campaign.audience.manual.join('\n'));
      setActiveSource('manual');
      initializedRef.current = true;
    } else if (campaign.audience.type === 'previous' && campaign.audience.previous) {
      setSelectedListId(campaign.audience.previous);
      setActiveSource('previous');
      initializedRef.current = true;
    } else if (campaign.audience.type === 'file' && campaign.audience.file.name) {
      // Restore file information from campaign data
      setFileInfo({
        name: campaign.audience.file.name,
        type: campaign.audience.file.type || '',
        size: campaign.audience.file.size || 0,
      });
      setActiveSource('file');
      initializedRef.current = true;
    }
  }, [campaign.audience]);

  useEffect(() => {
    // Reset state when audience changes
    if (campaign.audience && campaign.audience._id !== selectedListId) {
      setSelectedListId(campaign.audience._id);
      // setActiveSource('previous');
      initializedRef.current = true;
    }
  }, [campaign.audience]);

  // Handlers for each source type
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      setFileInfo({
        name: file.name,
        type: file.type,
        size: file.size,
      });
      setActiveSource('file');
      // Clear other sources
      setNumbersList('');
      setSelectedListId('');
    }
  };

  const handleNumbersChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.trim()) {
      setNumbersList(value);
      setActiveSource('manual');
      // Clear other sources
      setSelectedFile(null);
      setFileInfo(null);
      setSelectedListId('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } else {
      setNumbersList(value);
      if (!value) {
        setActiveSource(null);
      }
    }
  };

  const handleListSelection = (value: string) => {
    if (value) {
      setSelectedListId(value);
      setActiveSource('previous');
      // Clear other sources
      setSelectedFile(null);
      setFileInfo(null);
      setNumbersList('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } else {
      setSelectedListId('');
      setActiveSource(null);
    }
  };

  // Reset handlers
  const resetFile = () => {
    setSelectedFile(null);
    setFileInfo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setActiveSource(null);
  };

  const resetNumbersList = () => {
    setNumbersList('');
    setActiveSource(null);
  };

  const resetListSelection = () => {
    setSelectedListId('');
    setActiveSource(null);
  };

  /**
   * Validate phone numbers format
   */
  const validatePhoneNumbers = (numbers: string[]): string[] => {
    const phoneRegex = /^[+]?[1-9]\d{1,14}$/; // Basic international phone number format

    return numbers.filter((number) => {
      const cleanNumber = number.replace(/\s+/g, '');
      return phoneRegex.test(cleanNumber);
    });
  };

  const updateCampaign = () => {
    if (activeSource === 'file') {
      if (
        selectedFile.name !== campaign.audience?.file?.name ||
        selectedFile.size !== campaign.audience?.file?.size ||
        selectedFile.type !== campaign.audience?.file?.type
      ) {
        uploadAudienceFile({
          file: selectedFile as File,
          agentId: campaign.agent?._id || '',
        });
      }
    } else if (
      activeSource === 'manual' &&
      numbersList.trim() &&
      selectedListId === '' &&
      selectedFile === null
    ) {
      uploadManualNumbers({
        numbers: validatePhoneNumbers(numbersList.split(/[\n,]/).filter((n) => n.trim())),
        agentId: campaign.agent?._id || '',
      });
    } else if (activeSource === 'previous' && selectedListId) {
      setStepData({
        audience: {
          type: activeSource,
          _id: selectedListId || undefined,
          previous: activeSource === 'previous' ? selectedListId : undefined,
        },
      });
    }
  };

  const handleNext = () => {
    updateCampaign();
    onNext();
  };

  const handleBack = () => {
    // updateCampaign();
    onBack();
  };

  // Determine if Next button should be disabled

  useEffect(() => {
    if (type === 'edit' && campaign.audience._id) {
      setIsNextDisabled(false);
    } else {
      const disabled =
        !activeSource ||
        (activeSource === 'file' && !selectedFile && !fileInfo) ||
        (activeSource === 'manual' && !numbersList.trim()) ||
        (activeSource === 'previous' && !selectedListId);
      setIsNextDisabled(disabled);
    }
  }, [
    campaign,
    selectedListId,
    selectedFile,
    fileInfo,
    numbersList,
    activeSource,
    type,
    campaign.audience?._id,
  ]);

  // Determine UI classes based on active source
  const getStyleClasses = (elementSource: AudienceSourceType) => {
    if (activeSource === elementSource) {
      return 'bg-blue-50 border-2 border-blue-200';
    } else if (activeSource && activeSource !== elementSource) {
      return 'bg-gray-50 opacity-50';
    } else {
      return elementSource === 'file' ? 'bg-gray-100' : 'bg-white border border-gray-200';
    }
  };

  // Determine which file information to display
  const displayFileName = selectedFile ? selectedFile.name : fileInfo ? fileInfo.name : '';

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      {/* Upload Area */}
      <div
        className={`${getStyleClasses(
          'file',
        )} rounded-md py-10 px-4 flex justify-center items-center text-center relative transition-all`}
        onClick={() =>
          !activeSource || activeSource === 'file' ? fileInputRef.current?.click() : null
        }
        style={{
          cursor: !activeSource || activeSource === 'file' ? 'pointer' : 'default',
        }}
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
          {displayFileName ? (
            <p className="text-sm text-blue-700 font-medium m-0">{displayFileName}</p>
          ) : (
            <>
              <p className="text-sm text-gray-600 m-0">Upload .csv, .xlsx, .numbers, .txt files.</p>
              <p className="text-sm text-gray-500 m-0">We will parse the data for you.</p>
            </>
          )}
        </div>
        {(selectedFile || fileInfo) && (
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
            value={activeSource === 'previous' ? selectedListId : ''}
            onValueChange={handleListSelection}
            disabled={activeSource !== null && activeSource !== 'previous'}
          >
            <SelectTrigger id="previous-list" className={getStyleClasses('previous')}>
              <SelectValue placeholder="Select a previously used list" />
            </SelectTrigger>
            <SelectContent>
              {audiencePreviousList.map((list) => (
                <SelectItem key={list._id} value={list._id}>
                  {list.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {activeSource === 'previous' && (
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

      <StepNavigation onBack={handleBack} onNext={handleNext} isNextDisabled={isNextDisabled} />
    </div>
  );
};

export default AudienceSetupStep;
