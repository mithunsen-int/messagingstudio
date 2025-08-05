import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { AgentService } from '@/services/agentService';
import { useToast } from '@/hooks/use-toast';

const AddOwnAgentId = () => {
  const [agentId, setAgentId] = useState<string>('');
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleClose = () => {
    navigate('/brand');
  };
  const handleAddAgent = () => {
    AgentService.getInstance()
      .createAgent(agentId)
      .then((response) => {
        console.log('Agent added successfully:', response);
        toast({
          description: 'Agent added successfully',
          className: 'p-3',
          duration: 1000,
        });
        navigate('/brand');
      })
      .catch((error) => {
        toast({
          description: `Error adding agent: ${error.message}`,
          className: 'p-3 bg-red-500 text-white',
          duration: 1000,
        });
      });
  };

  return (
    <div className="campaign-page-container">
      <div className={`campaign-card w-full transition-all duration-300 p-[17px]`}>
        <div className="relative">
          <div className="clear-both">
            <div className="flex items-center space-x-2 justify-between">
              <div className="w-11/12">
                <h1 className="font-semibold leading-none text-base inline mr-2 ">RBM Setup</h1>
                <Badge variant="default" className="rounded-full">
                  RCS Campaign
                </Badge>
              </div>

              <button
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="text-sm mb-2 float-none text-neutral-400 mt-2">
              <div className="text-sm">
                <p className="text-sm ">
                  RBM (Rich Business Messaging) is Google's upgraded SMS experience that lets
                  businesses send interactive, branded messages—like images, buttons, and
                  carousels—right to a user's default messaging app.
                </p>
                <span className="font-bold">Don't have an RBM Agent?</span> Learn more{' '}
                <Link to="/learn-more" className="text-neutral-400 underline">
                  here
                </Link>
                , or{' '}
                <Link to="/support" className="text-neutral-400 underline">
                  contact support
                </Link>{' '}
                <span className="">to get help with a setup for your campaign.</span>
              </div>
            </div>

            <div className="absolute top-6 right-6"></div>
          </div>

          <Separator className="my-3" />
        </div>

        <div className="flex gap-[8px] mb-3 flex-col">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="rbm-agent-id" className="block text-sm font-medium">
                Add New RBM Agent ID*
              </label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="ml-1" tabIndex={-1}>
                    <Info className="h-4 w-4 " />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Enter your RBM Agent ID manually</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <div className="space-y-2">
            <Input
              id="rbm-agent-id"
              value={agentId || ''}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full py-2 !pl-[12px] !pr-[56px]"
              placeholder="Enter RBM Agent ID"
              tabIndex={0}
            />
          </div>
          <div className="space-y-2">
            <Button
              variant="default"
              className="w-full border-dark text-white hover:bg-gray-50"
              onClick={handleAddAgent}
              disabled={!agentId}
              tabIndex={0}
            >
              Add Your Own RBM Agent →
            </Button>
          </div>
        </div>
        <Separator className="my-3" />

        <div className="mt-0">
          <Button
            variant="outline"
            className="w-full border-dark text-gray-800 hover:bg-gray-50"
            onClick={() => navigate('/brand/create-brand-agent')}
          >
            Create New RBM Brand & Agent
          </Button>

          {/* Create New RBM Agent button */}
          <Button
            variant="outline"
            className="w-full border-dark text-gray-800 hover:bg-gray-50 mt-2"
            onClick={() => navigate('/brand/create-agent')}
          >
            Create Agent (Brand ID Exists)
          </Button>
        </div>
      </div>
    </div>
  );
};
export default AddOwnAgentId;
