import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Info } from 'lucide-react';

interface TooltipComponentProps {
  text: string;
  trigger?: React.ReactNode;
}
const TooltipComponent = ({
  text,
  trigger = <Info className="h-4 w-4" />,
}: TooltipComponentProps) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger className="ml-1" asChild>
        {trigger}
      </TooltipTrigger>
      <TooltipContent side="right" className="w-auto max-w-[250px]">
        <span className="text-xs">{text}</span>
        <TooltipArrow className="TooltipArrow" />
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);
export default TooltipComponent;
