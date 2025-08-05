import { Button } from '@/components/ui/button.tsx';
import { Calendar } from '@/components/ui/calendar.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Label } from '@/components/ui/label.tsx';
import { Textarea } from '@/components/ui/textarea.tsx';
import { cn } from '@/lib/utils.ts';
import { Suggestion } from '@/utils/types.tsx';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

const CalendarActionCard = ({ handleSuggestion, suggestionData, suggestionsIndex, cardIndex }) => {
  const [action, setAction] = useState(''); // State to manage additional cards
  const [startDate, setStartDate] = useState<Date>(suggestionData.type_meta?.startTime);
  const [endDate, setEndDate] = useState<Date>(suggestionData.type_meta?.endTime);
  const [suggestion, setSuggestion] = useState<Suggestion>(suggestionData); // State to manage additional cards
  const [saving, setSaving] = useState(false);
  const [openStartDate, setOpenStartDate] = useState(false); // Control popover visibility
  const [openEndDate, setOpenEndDate] = useState(false); // Control popover visibility

  useEffect(() => {
    if (
      !suggestion ||
      !suggestion.id ||
      !suggestion.type_meta ||
      !suggestion.text ||
      !suggestion.type_meta['startTime'] ||
      !suggestion.type_meta['endTime']
    ) {
      return;
    }

    setSaving(true);
    const timer = setTimeout(() => {
      if (suggestion != suggestionData && suggestion.id) {
        console.log('suggestion', suggestion);
        handleSuggestion(suggestion, suggestionsIndex, cardIndex);
      }
      setSaving(false);
    }, 2000);

    return () => clearTimeout(timer); // Cleanup to prevent multiple requests
  }, [suggestion]);

  useEffect(() => {
    setSuggestion((prev) => ({
      ...prev,
      type_meta: {
        ...prev.type_meta,
        startTime: startDate,
        endTime: endDate,
      },
    }));
  }, [startDate, endDate]);

  const handleMessage = (e) => {
    console.log('e', e);
    if (e && e.target && e.target.id == 'titleCalendarAction') {
      setSuggestion((prev) => ({
        ...prev,
        text: e.target.value,
        type: 'calendarAction',
        type_meta: { ...prev.type_meta, title: e.target.value },
      }));
    }
    if (e && e.target && e.target.id == 'descriptionCalendarAction') {
      setSuggestion((prev) => ({
        ...prev,
        type_meta: { ...prev.type_meta, description: e.target.value },
      }));
    }
  };

  const updateTimeInDate = (originalDate, timeString) => {
    const [hours, minutes] = timeString.split(':').map(Number);

    const updatedDate = new Date(originalDate);
    updatedDate.setHours(hours);
    updatedDate.setMinutes(minutes);
    updatedDate.setSeconds(0);
    updatedDate.setMilliseconds(0);

    return updatedDate;
  };

  const handleTimeChange = (timeValue: string, type: 'startTime' | 'endTime') => {
    if (!timeValue) return;
    if (type == 'startTime' && startDate) {
      setStartDate((prevDate) => updateTimeInDate(prevDate, timeValue));
    } else if (type == 'endTime' && endDate) {
      setEndDate((prevDate) => updateTimeInDate(prevDate, timeValue));
    }
  };

  function formatDateToTimeString(date: Date): string {
    if (!(date instanceof Date)) {
      date = new Date(date); // convert if needed
    }
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  return (
    <div className=" flex-1 pb-3">
      <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">Title*</div>
      <Input
        className="border border-slate-300 text-sm font-normal w-full leading-tight"
        id="titleCalendarAction"
        placeholder="Action title here"
        value={suggestion?.text ?? ''}
        onChange={handleMessage}
      />
      <div className="flex items-center space-x-2">
        <div className="flex-1">
          <div className="text-black text-sm font-medium leading-[14px] pt-3 pb-1.5">
            Description
          </div>
          <Textarea
            rows={3}
            className=" text-sm font-normal leading-tight"
            id="descriptionCalendarAction"
            placeholder="Your description goes here"
            value={suggestion?.type_meta['description'] ?? ''}
            onChange={handleMessage}
          />
        </div>
      </div>
      {/* <div className="grid grid-flow-row grid-cols-2  pt-3">
            <div className="row-start-1 col-start-1 w-full pr-3">
                <Label className="text-slate-900 text-sm font-medium leading-tight  pb-1.5">Start time*</Label>
                <Popover open={openStartDate} onOpenChange={setOpenStartDate}>
                    <PopoverTrigger asChild>
                        <Button onClick={() => setOpenStartDate(true)}
                            variant={"outline"}
                            className={cn(
                                "w-[140px]  justify-start text-left font-normal pl-3",
                                !startDate && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {startDate ? format(startDate, "yyyy-MM-dd") : <span>Pick a date</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 left-0">
                        <Calendar
                            id="startDateCalendarAction"
                            mode="single"
                            selected={startDate}
                            onSelect={(date) => {
                                console.log("start date",date);
                                setStartDate(date);
                                setOpenStartDate(false);

                            }}
                            initialFocus
                        />
                    </PopoverContent>
                </Popover>
            </div>
            <div className="row-start-1 col-start-2 pl-2">
                    <Label className="text-slate-900 text-sm font-medium leading-tight  pb-1.5">End time*</Label>

                    <Popover open={openEndDate} onOpenChange={setOpenEndDate}>
                        <PopoverTrigger asChild>
                            <Button onClick={() => setOpenEndDate(true)}
                                variant={"outline"}
                                className={cn(
                                    "w-[140px]  justify-start text-left font-normal pl-3",
                                    !endDate && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {endDate ? format(endDate, "yyyy-MM-dd")  : <span>Pick a date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 left-0">
                            <Calendar
                                id="endDateCalendarAction"
                                mode="single"
                                selected={endDate}
                                onSelect={(date) => {
                                    console.log("end date",date);
                                    setEndDate(date);
                                    setOpenEndDate(false);
                                }}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </div>

            </div> */}
      {/* ----------------------------- */}

      <div className="flex flex-col gap-4 pt-3">
        {/* Start Date & Time */}
        <div className="flex flex-row gap-4 items-end">
          <div className="flex-1">
            <Label className="text-slate-900 text-sm font-medium leading-tight block pb-1.5">
              Start Date*
            </Label>
            <Popover open={openStartDate} onOpenChange={setOpenStartDate}>
              <PopoverTrigger asChild>
                <Button
                  onClick={() => setOpenStartDate(true)}
                  variant={'outline'}
                  className={cn(
                    'w-full justify-start text-left font-normal pl-3',
                    !startDate && 'text-muted-foreground',
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, 'yyyy-MM-dd') : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 left-0">
                <Calendar
                  id="startDateCalendarAction"
                  mode="single"
                  selected={startDate}
                  onSelect={(date) => {
                    console.log('start date', date);
                    setStartDate(date);
                    setOpenStartDate(false);
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex-1">
            <Label
              htmlFor="start-time"
              className="text-slate-900 text-sm font-medium leading-tight block pb-1.5"
            >
              Start Time*
            </Label>
            <Input
              id="start-time"
              type="time"
              value={startDate ? formatDateToTimeString(startDate) : ''}
              onChange={(e) => {
                //setStartTime(e.target.value);
                handleTimeChange(e.target.value, 'startTime');
              }}
              // min="08:00"
              // max="20:00"
              step="1800"
              className="w-full"
            />
          </div>
        </div>

        {/* End Date & Time */}
        <div className="flex flex-row gap-4 items-end">
          <div className="flex-1">
            <Label className="text-slate-900 text-sm font-medium leading-tight block pb-1.5">
              End Date*
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  onClick={() => setOpenEndDate(true)}
                  variant={'outline'}
                  className={cn(
                    'w-full justify-start text-left font-normal pl-3',
                    !endDate && 'text-muted-foreground',
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, 'yyyy-MM-dd') : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 left-0">
                <Calendar
                  id="endDateCalendarAction"
                  mode="single"
                  selected={endDate}
                  onSelect={(date) => {
                    console.log('end date', date);
                    setEndDate(date);
                    setOpenEndDate(false);
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex-1">
            <Label
              htmlFor="end-time"
              className="text-slate-900 text-sm font-medium leading-tight block pb-1.5"
            >
              End Time
            </Label>
            <Input
              id="end-time"
              type="time"
              value={endDate ? formatDateToTimeString(endDate) : ''}
              onChange={(e) => {
                //setEndTime(e.target.value)
                handleTimeChange(e.target.value, 'endTime');
              }}
              // min="08:00"
              // max="20:00"
              step="1800"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* -------------------------- */}
    </div>
  );
};

export default CalendarActionCard;
