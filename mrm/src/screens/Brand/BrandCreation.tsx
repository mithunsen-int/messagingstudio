import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BRAND_STEPS, BrandStep } from '@/utils/brandTypes';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, X } from 'lucide-react';

// Step components

import './BrandCreation.scss';

import BrandCreationStep, {
  BrandCreationStepDescription,
} from '@/components/features/agent/steps/BrandCreation';
import StepNavigation from '@/components/features/campaign/StepNavigation';
import AgentSetupStep, {
  AgentSetupStepDescription,
} from '@/components/features/agent/steps/AgentSetup';
import AgentVisualsStep, {
  AgentVisualsStepDescription,
} from '@/components/features/agent/steps/AgentVisuals';
import TestDevicesStep, {
  TestDevicesStepDescription,
} from '@/components/features/agent/steps/TestDevices';
import ReviewStep from '@/components/features/agent/steps/Review';
import { Button } from '@/components/ui/button';
import BrandSetupStep, {
  BrandSetupStepDescription,
} from '@/components/features/agent/steps/BrandSetup';

export async function loader() {
  return [];
}
interface BrandCreationProps {}

const BrandCreation: React.FC<BrandCreationProps> = ({}) => {
  const { step } = useParams<{ step: string }>();
  const navigate = useNavigate();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [prevStepIndex, setPrevStepIndex] = useState<number | null>(null);
  const [brandID, setBrandID] = useState<string | null>('01c71aad-f85e-4684-9d53-190cf5682678');
  const [agentID, setAgentID] = useState<string | null>('united_airlines__kmfedtul_agent');

    // Determine current step index based on URL parameter
  const getCurrentStepIndex = (): number => {
    if (!step) return 0;
    const index = BRAND_STEPS.findIndex((s) => s === step);
    return index >= 0 ? index : 0;
  };
  const currentStepIndex = getCurrentStepIndex();
  const currentStep = BRAND_STEPS[currentStepIndex];

  // Track step changes for transition effects
  useEffect(() => {
    if (prevStepIndex !== null && prevStepIndex !== currentStepIndex) {
      // Determine direction based on index change
      setDirection(currentStepIndex > prevStepIndex ? 'next' : 'prev');
      setIsTransitioning(true);

      // Reset transition state after animation completes
      const timer = setTimeout(() => {
        setIsTransitioning(false);
      }, 300); // Match this with CSS transition duration

      return () => clearTimeout(timer);
    }

    // Update previous step index
    setPrevStepIndex(currentStepIndex);
  }, [currentStepIndex, prevStepIndex]);

  // Navigation functions
  const goToStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < BRAND_STEPS.length) {
      // Start transition before navigation
      setDirection(stepIndex > currentStepIndex ? 'next' : 'prev');
      setIsTransitioning(true);

      // Delay navigation slightly to allow transition to start
      setTimeout(() => {
        navigate(`/brand/${BRAND_STEPS[stepIndex]}`);
      }, 50);
    }
  };

  const nextStep = () => {
    goToStep(currentStepIndex + 1);
  };

  const prevStep = () => {
    goToStep(currentStepIndex - 1);
  };

  const handleClose = () => {
    navigate('/');
  };


  // Render the current step component
  const renderStep = () => {
    switch (currentStep) {
      case 'rbm-brand-setup':
        return (
          <>
            
            <Separator className="my-3" />
            {/* <StepNavigation onBack={handleFirstStepBack} onNext={nextStep} /> */}
            <div className="space-y-2">
              <Button
                className="w-full font-medium border-black transition-all"
                variant={'outline'}
                onClick={() => null}
              >
                Create New RBM Brand & Agent
              </Button>
              <Button
                className="w-full font-medium border-black transition-all"
                variant={'outline'}
                onClick={() => null}
              >
                Create Agent (Brand ID Exists)
              </Button>
              <Button
                className="w-full font-medium bg-black text-white transition-all"
                variant={'ghost'}
                onClick={nextStep}
              >
                Next
              </Button>
            </div>
          </>
        );
      case 'creation':
        return (
          <>
            <BrandCreationStep 
              nextStep={nextStep}
              prevStep={prevStep}
            />            
          </>
        );
      case 'rbm-agent-setup':
        return (
          <>
            {/* <AgentSetupStep
              agentData={agentData}
              getFieldValue={getAgentField}
              updateField={updateAgentField}
              brandID={brandID}
            /> */}
            <Separator className="my-3" />
            <StepNavigation onBack={prevStep} onNext={nextStep} />
          </>
        );

      case 'rbm-agent-visuals':
        return (
          <>
            {/* <AgentVisualsStep
              brandID={brandID}
              getFieldValue={getAgentVisualsField}
              updateField={updateAgentVisualsField}
            /> */}
            <Separator className="my-3" />
            <StepNavigation onBack={prevStep} onNext={nextStep} />
          </>
        );
      case 'rbm-test-devices':
        return (
          <>
            {/* <TestDevicesStep
              brandID={brandID}
              agentID={agentID}
              updateField={updateTestDevicesField}
              getFieldValue={getTestDevicesField}
            /> */}
            <Separator className="my-3" />
            <StepNavigation onBack={prevStep} onNext={nextStep} />
          </>
        );
      case 'review':
        return (
          <>
            {/* <ReviewStep
              brandID={brandID}
              agentID={agentID}
              brandData={brandData}
              agentData={agentData}
              agentVisualsData={agentVisualsData}
              testDevicesData={testDevicesData}
            /> */}
            <Separator className="my-3" />
            <Button
              onClick={() => {
                navigate('/');
              }}
              className="w-full bg-black text-sm font-medium leading-6 text-white hover:bg-gray-800 h-10 px-3"
            >
              <CheckCircle className="h-5 w-5 text-white mr-2" />
              Submit for Verification
            </Button>
          </>
        );

      default:
        return null;
    }
  };

  // Helper functions for step titles and descriptions
  function getStepTitle(step: BrandStep): string {
    switch (step) {
      case 'rbm-brand-setup':
        return 'RBM Setup';
      case 'creation':
        return 'RBM Brand Creation';
      case 'rbm-agent-setup':
        return 'RBM Agent Setup';
      case 'rbm-agent-visuals':
        return 'RBM Agent Visuals';
      case 'rbm-test-devices':
        return 'RBM Test Devices';
      case 'review':
        return 'Review';
    }
  }

  function getStepDescription(step: BrandStep): string | JSX.Element {
    switch (step) {
      case 'rbm-brand-setup':
        return BrandSetupStepDescription;
      case 'creation':
        return BrandCreationStepDescription;
      case 'rbm-agent-setup':
        return AgentSetupStepDescription;
      case 'rbm-agent-visuals':
        return AgentVisualsStepDescription;
      case 'rbm-test-devices':
        return TestDevicesStepDescription;
      case 'review':
        return 'Review all your brand and agent details before submitting for approval.';
    }
  }

  // Determine the appropriate transition classes
  const getTransitionClasses = () => {
    if (!isTransitioning) return '';

    return direction === 'next' ? 'animate-slide-out-left' : 'animate-slide-out-right';
  };

  const getEnterTransitionClasses = () => {
    if (!isTransitioning) return '';

    return direction === 'next' ? 'animate-slide-in-right' : 'animate-slide-in-left';
  };

  return (
    <div className="brand-page-container mb-[35px]">
      <div className={`brand-card w-full transition-all duration-300 p-[17px]`}>
        <div className="relative">
          <div className="clear-both">
            <div className="flex items-center space-x-2 justify-between">
              <div className="w-11/12">
                <h1 className="font-semibold leading-none text-base inline mr-2 ">
                  [{currentStepIndex}] {getStepTitle(currentStep)}
                </h1>
                <Badge variant="default" className="rounded-full">
                  {' '}
                  RBM Creator
                </Badge>
              </div>

              <button
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="text-sm font-normal leading-5 text-neutral-400 mt-2">
              {getStepDescription(currentStep)}
            </div>

            <div className="absolute top-6 right-6"></div>
          </div>

          <Separator className="my-3" />
        </div>

        <div
          className={`transition-all duration-300 ${getTransitionClasses()} ${getEnterTransitionClasses()}`}
        >
          {renderStep()}
        </div>
      </div>
    </div>
  );
};

export default BrandCreation;
