import { Button } from '@/components/ui/button';
import React from 'react';

interface StepNavigationProps {
  onBack: () => void;
  onNext: () => void;
  isNextDisabled?: boolean;
  noBackButton?: boolean;
  backLabel?: string;
  nextLabel?: string;
  className?: string;
}

const StepNavigation: React.FC<StepNavigationProps> = ({
  onBack,
  onNext,
  isNextDisabled = false,
  noBackButton = false,
  backLabel = '← Back',
  nextLabel = 'Next →',
  className = 'flex justify-between mt-2',
}) => {
  return (
    <div className={className}>
      {!noBackButton && (
        <Button
          variant="outline"
          onClick={onBack}
          className="w-50 mr-1 py-3 leading-none border-black"
        >
          {backLabel}
        </Button>
      )}
      <Button
        variant="default"
        type="submit"
        onClick={onNext}
        disabled={isNextDisabled}
        className={
          noBackButton
            ? 'w-full'
            : 'w-50 mr-1 py-3 border-black border-[1px] disabled:opacity-[0.2]'
        }
      >
        {nextLabel}
      </Button>
    </div>
  );
};

export default StepNavigation;
