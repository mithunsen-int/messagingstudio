import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Campaign as CampaignDbType } from '@/types/response';
import { Campaign } from '@/utils/campaignTypes';
import React, { useCallback, useMemo, useState } from 'react';
import StepNavigation from '../StepNavigation';

interface ReleaseScheduleStepProps {
  campaign: Partial<Campaign | CampaignDbType>;
  updateCampaign: (data: Partial<Campaign>) => void;
  onNext: () => void;
  onBack: () => void;
}

const ReleaseScheduleStep: React.FC<ReleaseScheduleStepProps> = ({
  campaign,
  updateCampaign,
  onNext,
  onBack,
}) => {
  // Helper function to format date as YYYY-MM-DD
  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  // Helper function to format time as HH:MM
  const formatTime = (date: Date): string => {
    return date.toTimeString().slice(0, 5);
  };

  // Helper function to parse date from string
  const parseDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? null : date;
  };

  // Get current date and time for validation
  const now = new Date();
  const todayFormatted = formatDate(now);
  const currentTimeFormatted = formatTime(now);

  // Initialize state with proper date/time parsing
  const [startDate, setStartDate] = useState<Date | null>(() => {
    if ('schedule' in campaign && campaign.schedule?.startDate) {
      return campaign.schedule.startDate;
    }
    if ('start_date' in campaign && campaign.start_date) {
      return parseDate(campaign.start_date);
    }
    return null;
  });

  const [endDate, setEndDate] = useState<Date | null>(() => {
    if ('schedule' in campaign && campaign.schedule?.endDate) {
      return campaign.schedule.endDate;
    }
    if ('end_date' in campaign && campaign.end_date) {
      return parseDate(campaign.end_date);
    }
    return null;
  });

  const [startTime, setStartTime] = useState<string>(() => {
    if ('schedule' in campaign && campaign.schedule?.startTime) {
      return campaign.schedule.startTime;
    }
    if ('start_time' in campaign && campaign.start_time) {
      return campaign.start_time;
    }
    return '';
  });

  const [endTime, setEndTime] = useState<string>(() => {
    if ('schedule' in campaign && campaign.schedule?.endTime) {
      return campaign.schedule.endTime;
    }
    if ('end_time' in campaign && campaign.end_time) {
      return campaign.end_time;
    }
    return '';
  });

  // Memoized minimum date calculation
  const minDate = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day for proper comparison

    // Only set tomorrow as minimum if current time is after 6 PM
    const currentHour = new Date().getHours();
    if (currentHour >= 18) {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      return tomorrow;
    }
    return today;
  }, []);

  // Memoized minimum time calculation
  const minTime = useMemo(() => {
    if (!startDate) return '08:00';

    const startDateFormatted = formatDate(startDate);
    const todayFormatted = formatDate(new Date());
    const currentTime = new Date();

    const isToday = startDateFormatted === todayFormatted;

    if (isToday) {
      const currentHour = currentTime.getHours();
      const currentMinute = currentTime.getMinutes();

      // If current time is before 8 AM, min time is 8 AM
      if (currentHour < 8) return '08:00';

      // If current time is after 6 PM, this shouldn't happen due to date validation
      if (currentHour >= 18) return '08:00';

      // Round up to next 15-minute interval for better UX
      const nextQuarter = Math.ceil(currentMinute / 15) * 15;
      if (nextQuarter >= 60) {
        return `${(currentHour + 1).toString().padStart(2, '0')}:00`;
      }
      return `${currentHour.toString().padStart(2, '0')}:${nextQuarter
        .toString()
        .padStart(2, '0')}`;
    }

    return '08:00';
  }, [startDate]);

  // Validation logic
  const isValidConfiguration = useMemo(() => {
    if (!startDate || !endDate || !startTime.trim() || !endTime.trim()) {
      return false;
    }

    // Check if end date is not before start date
    if (endDate < startDate) {
      return false;
    }

    // Check if start date is not before minimum allowed date
    if (startDate < minDate) {
      return false;
    }

    // Check time constraints
    if (startTime < '08:00' || endTime > '18:00') {
      return false;
    }

    // If same day, check if end time is after start time
    if (formatDate(startDate) === formatDate(endDate) && endTime <= startTime) {
      return false;
    }

    // Check if start time meets minimum requirement for today
    const startDateFormatted = formatDate(startDate);
    const todayFormatted = formatDate(new Date());
    const currentTime = new Date();

    if (startDateFormatted === todayFormatted) {
      const currentHour = currentTime.getHours();
      const currentMinute = currentTime.getMinutes();

      if (currentHour >= 8 && currentHour < 18) {
        const nextQuarter = Math.ceil(currentMinute / 15) * 15;
        let requiredMinTime;
        if (nextQuarter >= 60) {
          requiredMinTime = `${(currentHour + 1).toString().padStart(2, '0')}:00`;
        } else {
          requiredMinTime = `${currentHour.toString().padStart(2, '0')}:${nextQuarter
            .toString()
            .padStart(2, '0')}`;
        }

        if (startTime < requiredMinTime) {
          return false;
        }
      }
    }

    return true;
  }, [startDate, endDate, startTime, endTime, minDate, minTime, todayFormatted]);

  // Handle date range selection
  const handleDateRangeSelect = useCallback(
    (range: { from?: Date; to?: Date } | undefined) => {
      if (range?.from) {
        setStartDate(range.from);

        // Auto-adjust start time if selecting today and current time constraints apply
        const selectedDateFormatted = formatDate(range.from);
        const todayFormatted = formatDate(new Date());
        const currentTime = new Date();

        if (selectedDateFormatted === todayFormatted) {
          const currentHour = currentTime.getHours();
          const currentMinute = currentTime.getMinutes();

          if (currentHour >= 8 && currentHour < 18) {
            const nextQuarter = Math.ceil(currentMinute / 15) * 15;
            let newMinTime;
            if (nextQuarter >= 60) {
              newMinTime = `${(currentHour + 1).toString().padStart(2, '0')}:00`;
            } else {
              newMinTime = `${currentHour.toString().padStart(2, '0')}:${nextQuarter
                .toString()
                .padStart(2, '0')}`;
            }

            if (startTime < newMinTime) {
              setStartTime(newMinTime);
            }
          }
        }
      }

      if (range?.to) {
        setEndDate(range.to);
      }
    },
    [startTime],
  );

  // Handle start time change
  const handleStartTimeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newStartTime = e.target.value;
      setStartTime(newStartTime);

      // Auto-adjust end time if it becomes invalid
      if (startDate && endDate && formatDate(startDate) === formatDate(endDate)) {
        if (endTime <= newStartTime) {
          // Set end time to at least 1 hour after start time, but not beyond 18:00
          const [hours, minutes] = newStartTime.split(':').map(Number);
          const newEndHour = Math.min(hours + 1, 18);
          const newEndTime = `${newEndHour.toString().padStart(2, '0')}:${minutes
            .toString()
            .padStart(2, '0')}`;
          if (newEndTime <= '18:00') {
            setEndTime(newEndTime);
          }
        }
      }
    },
    [startDate, endDate, endTime],
  );

  // Handle form submission
  const handleNext = useCallback(() => {
    if (!isValidConfiguration) return;

    updateCampaign({
      schedule: {
        startDate,
        endDate,
        startTime,
        endTime,
      },
    });
    onNext();
  }, [isValidConfiguration, updateCampaign, onNext, startDate, endDate, startTime, endTime]);

  return (
    <div className="release-schedule space-y-6">
      <div className="space-y-4">
        <div>
          <Label>Campaign Start & End Dates*</Label>
          <div className="mt-2">
            <Calendar
              mode="range"
              selected={{
                from: startDate || undefined,
                to: endDate || undefined,
              }}
              onSelect={handleDateRangeSelect}
              disabled={(date) => date < minDate}
              className="rounded-md border campaign-calendar"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="start-time">Start Time*</Label>
            <Input
              id="start-time"
              type="time"
              value={startTime}
              onChange={handleStartTimeChange}
              min={minTime}
              max="18:00"
              step="900" // 15-minute intervals
            />
          </div>
          <div>
            <Label htmlFor="end-time">End Time*</Label>
            <Input
              id="end-time"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              min={startTime || '08:00'}
              max="18:00"
              step="900" // 15-minute intervals
            />
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      <StepNavigation onBack={onBack} onNext={handleNext} isNextDisabled={!isValidConfiguration} />
    </div>
  );
};

export default ReleaseScheduleStep;
