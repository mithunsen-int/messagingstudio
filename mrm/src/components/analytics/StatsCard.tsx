import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface StatsCardProps {
  label: string;
  value: string | number;
  percentChange: number | null;
}

export const StatsCard: React.FC<StatsCardProps> = ({ label, value, percentChange }) => {
  // Prefix a plus sign if the percentage is positive
  const formattedPercent =
    percentChange === null ? '-' : `${percentChange >= 0 ? '+' : ''}${percentChange}%`;

  return (
    <Card>
      <CardContent className="py-[18px] px-6 space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm font-normal leading-6 text-black font-['Inter'] truncate overflow-hidden text-ellipsis">
            {label}
          </span>

          <span className="text-[12px] font-medium leading-4 text-[#2419F3] text-right font-['Inter']">
            {formattedPercent}
          </span>
        </div>
        <div className="text-[30px] font-medium leading-[40px] tracking-[-0.3px] text-black font-['Inter'] truncate overflow-hidden text-ellipsis">
          {value}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
