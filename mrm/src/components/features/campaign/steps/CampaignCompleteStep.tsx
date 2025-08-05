import React from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CampaignCompleteStepProps {
  onGoDashboard: () => void;
}

const CampaignCompleteStep: React.FC<CampaignCompleteStepProps> = ({ onGoDashboard }) => {
  return (
    <div className="space-y-6">
        <div className="space-y-4 mb-2 py-2">
            <div className='clear-both'>
                <div className="flex flex-col gap-2">
                <Button variant="outline" className="w-full" onClick={() => window.open('https://business-communications.cloud.google.com/console/partner-console/rbmx/overview?agentId={AGENTID}', '_blank')}>Visit RBM Console</Button>
                <Button className="w-full" onClick={onGoDashboard}>Go to Dashboard</Button>
                </div>
            </div>
        </div>
    </div>
  );
};
export const CampaignCompleteStepDescription = (
    <div className="text-sm">
        Don't forget to visit your{' '}
        <Link to="https://business-communications.cloud.google.com/console/partner-console/rbmx/overview?agentId={AGENTID}" target="_blank" rel="noopener noreferrer" className="underline text-gray-700">
            RBM console
        </Link>{' '}
        & add your phone number(s) to receive messages for the flow connected to this campaign.
        <br />
        <br/>You can test this campaign from the dashboard anytime.
        <br/>
    </div>
);

export default CampaignCompleteStep;
