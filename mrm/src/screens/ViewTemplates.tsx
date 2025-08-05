import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCampaignStore } from '@/features/campaigns/store/campaignStore';
import { CampaignService } from '@/services/campaignService';
import { CheckCircle } from 'lucide-react';
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

type TemplateSelectionProps = {
  type: 'design' | 'campaign';
};

export default function TemplateSelection({ type = 'design' }: TemplateSelectionProps) {
  const { reset } = useCampaignStore();
  const [templateType, setTemplateType] = React.useState<
    'blank' | 'simple' | 'capable' | 'advance'
  >(null);

  const navigate = useNavigate();
  const { state } = useLocation();
  const campaignService = CampaignService.getInstance();

  React.useEffect(() => {
    if (templateType === 'blank') {
      if (type === 'campaign') {
        reset();
        navigate('/campaign/create');
      } else if (type === 'design') {
        navigate(
          '/',
          state?.shouldOpenCreateDesignModal
            ? {
                state: {
                  openCreateDesignModal: true, // will pass this to previous page
                },
                replace: true,
              }
            : null,
        );
      }
    }
  }, [templateType]);

  const handleBlankDesign = () => {
    setTemplateType('blank');
  };

  const handleUseTemplate = async (type: 'simple' | 'moderate' | 'advanced') => {
    try {
      let designId = '';
      switch (type) {
        case 'simple':
          designId = import.meta.env.VITE_SIMPLE_DESIGN_ID || '';
          break;

        case 'moderate':
          designId = import.meta.env.VITE_MODERATE_DESIGN_ID || '';
          break;
        case 'advanced':
          designId = import.meta.env.VITE_ADVANCED_DESIGN_ID || '';
          break;

        default:
          break;
      }

      if (designId) {
        const duplicateDesignRes = await campaignService.copyDesignForNewCampaign(designId);
        if (duplicateDesignRes.success && duplicateDesignRes.data) {
          navigate(`/flowBuilder/${duplicateDesignRes.data}/edit`);
          /* navigate('/create-campaign/rbm-setup', {
            state: { design: { id: duplicateDesignRes.data } },
          }); */
        } else {
          throw new Error('Failed to duplicate design. Please try again.');
          // Handle error appropriately, e.g., show a notification
        }
      } else {
        throw new Error('Design ID not found for the selected template.');
        // Handle error appropriately, e.g., show a notification
      }
    } catch (error) {
      console.error('Error using template:', error);
      // Handle error appropriately, e.g., show a notification
    }
  };

  return (
    <div className="w-full flex flex-col flex-1 items-center justify-center gap-4">
      <div className="w-full relative rounded-lg bg-white flex flex-col items-start justify-center p-6 gap-2.5 text-left text-sm text-slate-900 font-inter">
        <div className="w-full flex flex-row items-center justify-center gap-2.5">
          {/* Simple Template Card */}
          <Card className="flex-1 shadow-none rounded-md bg-white border border-gray-200 flex flex-col items-end justify-between p-6 gap-0">
            <div className="w-full flex flex-col items-end justify-start">
              <div className="w-full flex flex-col items-start justify-start gap-2">
                <div className="w-full flex flex-row items-center justify-between">
                  <h3 className="relative leading-7 font-semibold text-lg m-0">Simple</h3>
                </div>
                <p className="w-full relative text-sm leading-5 text-neutral-700 m-0 mb-3 pb-[2px]">
                  A visually striking, one-tap experience that delivers a high-quality image and
                  message directly to the user—ideal for brand storytelling with no friction.
                  <br />
                  <br />
                </p>
              </div>
            </div>
            <div className="w-full flex flex-row items-center justify-end text-sm text-white">
              <Button
                variant="default"
                className="flex-1 rounded-md bg-black flex flex-row items-center justify-center py-2 px-4 gap-2"
                onClick={() => handleUseTemplate('simple')}
              >
                <CheckCircle className="w-4 h-4" />
                <span className="relative leading-6 font-medium">Use Template</span>
              </Button>
            </div>
          </Card>

          {/* Capable Template Card */}
          <Card className="flex-1 shadow-none rounded-md bg-white border border-gray-200 flex flex-col items-end justify-start p-6 gap-4">
            <div className="w-full flex flex-col items-end justify-start">
              <div className="w-full flex flex-col items-start justify-start gap-2">
                <div className="w-full flex flex-row items-center justify-between">
                  <h3 className="relative leading-7 font-semibold text-lg m-0">Capable</h3>
                </div>
                <p className="w-full relative text-sm leading-5 text-neutral-700 m-0 mb-3">
                  A guided yet lightweight interaction that invites users to engage through
                  quick-choice buttons and rich media, balancing education with conversion
                  potential.
                </p>
              </div>
            </div>
            <div className="w-full flex flex-row items-center justify-end text-sm text-white">
              <Button
                variant="default"
                className="flex-1 rounded-md bg-black flex flex-row items-center justify-center py-2 px-4 gap-2"
                onClick={() => handleUseTemplate('moderate')}
              >
                <CheckCircle className="w-4 h-4" />
                <span className="relative leading-6 font-medium">Use Template</span>
              </Button>
            </div>
          </Card>

          {/* Advanced Template Card */}
          <Card className="flex-1 shadow-none rounded-md bg-white border border-gray-200 flex flex-col items-end justify-start p-6 gap-4">
            <div className="w-full flex flex-col items-end justify-start">
              <div className="w-full flex flex-col items-start justify-start gap-2">
                <div className="w-full flex flex-row items-center justify-between">
                  <h3 className="relative leading-7 font-semibold text-lg m-0">Advanced</h3>
                </div>
                <p className="w-full relative text-sm leading-5 text-neutral-700 m-0 mb-3">
                  An immersive, multi-step journey that lets users explore options, dive into
                  product details, and seamlessly complete a booking—optimized for high-intent
                  conversion.
                </p>
              </div>
            </div>
            <div className="w-full flex flex-row items-center justify-end text-sm text-white">
              <Button
                variant="default"
                className="flex-1 rounded-md bg-black flex flex-row items-center justify-center py-2 px-4 gap-2"
                onClick={() => handleUseTemplate('advanced')}
              >
                <CheckCircle className="w-4 h-4" />
                <span className="relative leading-6 font-medium">Use Template</span>
              </Button>
            </div>
          </Card>
        </div>

        <Card className="w-full shadow-none rounded-md bg-white border border-gray-200 flex flex-col items-end justify-start p-6 text-center text-gray-400">
          <div className="w-full relative leading-5">
            <Button
              variant="default"
              onClick={() => setTemplateType('blank')}
              className="flex-1 rounded-md bg-black flex flex-row items-center justify-center py-2 w-full px-4 gap-2"
            >
              Start Without Template {type}
            </Button>
          </div>
        </Card>

        {/* Note Card */}
        <Card className="w-full shadow-none rounded-md bg-white border border-gray-200 flex flex-col items-end justify-start p-6 text-center text-gray-400">
          <div className="w-full relative leading-5">
            <p className="m-0 text-sm">
              <strong className="font-inter">Please note </strong>
              <span>
                → Designs and campaigns are created separately, but you can link them anytime.{' '}
              </span>
            </p>
            <p className="m-0 text-sm">
              This allows you to test different designs and audiences for better results.
            </p>
          </div>
        </Card>

        {/* Cancel Button */}
        <Link
          to="/"
          className="w-full rounded-md bg-white h-10 flex flex-row items-center justify-center py-2 px-4 box-border text-black opacity-50"
        >
          <span className="relative leading-6 font-medium">Cancel</span>
        </Link>
      </div>
    </div>
  );
}
