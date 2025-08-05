import React, { useEffect } from 'react';
import { Label } from '@/components/ui/label';
import TooltipComponent from '@/components/common/TooltipComponent';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

interface TestDevicesStepProps {
  brandID: string;
  agentID: string;
  testDevicesData: string;
  setTestDevicesData: (data: string) => void;
  handleTestDevicesComplete?: (complete: boolean) => void;
}

const TestDevicesStep: React.FC<TestDevicesStepProps> = ({
  brandID,
  agentID,
  testDevicesData,
  setTestDevicesData,
  handleTestDevicesComplete = (complete: boolean) => {},
}) => {

  useEffect(() => {
    const isComplete = Boolean(testDevicesData.trim());
    handleTestDevicesComplete(isComplete);
  }, [testDevicesData, handleTestDevicesComplete]);

  return (
    <div className="space-y-6">
      <div className="space-y-4 mb-1">
        <div className="space-y-2 opacity-30">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium leading-5 text-slate-900 ">Brand ID</span>
            <span className="text-sm font-normal leading-5 text-slate-900 text-right">
              {brandID}
            </span>
          </div>
        </div>
        <div className="space-y-2 opacity-30">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium leading-5 text-slate-900 ">Agent ID</span>
            <span className="text-sm font-normal leading-5 text-slate-900 text-right">
              {brandID}
            </span>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-name" className="text-sm font-medium leading-5 text-slate-900">
              Paste List of Numbers*
            </Label>
            <TooltipComponent text={'Upload Agent Logo'} />
          </div>
          <div className="flex space-x-2">
            <Textarea
              id="test-numbers"
              value={testDevicesData}
              onChange={(e) => setTestDevicesData(e.target.value)}
              rows={3}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
export const TestDevicesStepDescription = (
  <div className="text-sm font-normal leading-5 text-neutral-400">
    Add test devices to preview and validate your agent before launch, so you can see your campaign
    in action.
  </div>
);

export default TestDevicesStep;
