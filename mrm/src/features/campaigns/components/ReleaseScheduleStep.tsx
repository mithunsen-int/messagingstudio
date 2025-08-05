import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { formatDate, parseDate } from '@/utils/TextUtils';
import React, { useState } from 'react';
import { useUpdateCampaign } from '../hooks/useCampaign';
import { useCampaignStore } from '../store/campaignStore';
import StepNavigation from './StepNavigation';

interface ReleaseScheduleStepProps {
  onNext: () => void;
  onBack: () => void;
}

const ReleaseScheduleStep: React.FC<ReleaseScheduleStepProps> = ({ onNext, onBack }) => {
  const campaign = useCampaignStore((state) => state.campaign);
  const setStepData = useCampaignStore((state) => state.setStepData);
  const { mutate: updateCampaign } = useUpdateCampaign(campaign._id || '');

  const [startDate, setStartDate] = useState<Date>(parseDate(campaign.schedule?.startDate) || null);
  const [endDate, setEndDate] = useState<Date>(parseDate(campaign.schedule?.endDate) || null);
  const [startTime, setStartTime] = useState<string>(campaign.schedule?.startTime || '');
  const [endTime, setEndTime] = useState<string>(campaign.schedule?.endTime || '');

  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  const [isNextDisabled, setIsNextDisabled] = useState(true);

  React.useEffect(() => {
    const isInvalidRange =
      !startDate ||
      !endDate ||
      !startTime?.trim() ||
      !endTime?.trim() ||
      (startDate && endDate && endDate < startDate);

    setIsNextDisabled(isInvalidRange);
  }, [startDate, endDate, startTime, endTime]);

  const handleNext = () => {
    const startDateFormatted = startDate ? formatDate(startDate) : '';
    const endDateFormatted = endDate ? formatDate(endDate) : '';

    setStepData({
      schedule: {
        startDate: startDateFormatted,
        endDate: endDateFormatted,
        startTime,
        endTime,
      },
    });
    updateCampaign({
      startDate: startDateFormatted,
      endDate: endDateFormatted,
      startTime,
      endTime,
    });
    onNext();
  };

  const handleBack = () => {
    const startDateFormatted = startDate ? formatDate(startDate) : '';
    const endDateFormatted = endDate ? formatDate(endDate) : '';
    setStepData({
      schedule: {
        startDate: startDateFormatted,
        endDate: endDateFormatted,
        startTime,
        endTime,
      },
    });
    onBack();
  };

  return (
    <div className="release-schedule space-y-6">
      <div className="space-y-4">
        <div>
          <Label>Campaign Start & End Dates*</Label>
          <div className="mt-2">
            <Calendar
              mode="range"
              selected={{
                from: startDate,
                to: endDate,
              }}
              onSelect={(range) => {
                if (range?.from) setStartDate(range.from);
                if (range?.to) setEndDate(range.to);
              }}
              month={currentMonth}
              onMonthChange={setCurrentMonth}
              className="rounded-md border campaign-calendar w-full"
              disabled={{ before: new Date() }}
            />
          </div>
        </div>

        <div className="flex">
          <div className="flex-1">
            <Label htmlFor="start-time">Start Time*</Label>
          </div>
          <div className="flex-1">
            <Input
              id="start-time"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              min="08:00"
              max="20:00"
              step="1800"
            />
          </div>
        </div>
        <div className="flex">
          <div className="flex-1">
            <Label htmlFor="end-time">End Time*</Label>
          </div>
          <div className="flex-1">
            <Input
              id="end-time"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              min="08:00"
              max="20:00"
              step="1800"
            />
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Navigation Buttons */}
      <StepNavigation onBack={handleBack} onNext={handleNext} isNextDisabled={isNextDisabled} />
    </div>
  );
};

export default ReleaseScheduleStep;
