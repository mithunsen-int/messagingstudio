import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Info, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { AgentService } from '@/services/agentService';
import BrandCreationStep from '@/components/features/agent/steps/BrandCreation';
import AgentSetupStep from '@/components/features/agent/steps/AgentSetup';
import AgentVisualsStep from '@/components/features/agent/steps/AgentVisuals';
import StepNavigation from '@/components/features/campaign/StepNavigation';
import TestDevicesStep from '@/components/features/agent/steps/TestDevices';
import ReviewStep from '@/components/features/agent/steps/Review';

import {
  BrandTitile,
  BrandDescription,
  AgentTitile,
  AgentDescription,
  AgentVisualTtile,
  AgentVisualDescription,
  TestDeviceTitle,
  TestDeviceDescription,
  ReviewTitle,
  ReviewDescription,
} from './BrandAgentTitleDescription';
import { Brand, Agent } from '@/types/customBrand';

const BrandAgentCreation = () => {
  const STEPS = [
    'BRAND_CREATION',
    'AGENT_CREATION',
    'AGENT_VISUAL',
    'TEST_DEVICE',
    'REVIEW',
  ] as const;
  type Step = (typeof STEPS)[number];
  const [currentStep, setCurrentStep] = useState<Step>('BRAND_CREATION');

  const [brandData, setBrandData] = useState<Brand>({
    name: '',
    description: '',
    website: '',
    logo: '',
    privacyPolicy: '',
    termsOfService: '',
  });
  const [brandComplete, setBrandComplete] = useState<boolean>(false);

  const [agentData, setAgentData] = useState<Partial<Agent>>({
    name: '',
    description: '',
    region: '',
    category: '',
    usecase: '',
    email: '',
    phone: '',
  });
  const [agentComplete, setAgentComplete] = useState<boolean>(false);

  const [agentVisualsData, setAgentVisualsData] = useState<Partial<Agent>>({
    hexUIColor: '',
    logo: '',
    heroImage: ''
  });
  const [agentVisualsComplete, setAgentVisualsComplete] = useState<boolean>(false);


  const [testDevicesData, setTestDevicesData] = useState<string>("");
  const [testDevicesComplete, setTestDevicesComplete] = useState<boolean>(false);


  const navigate = useNavigate();

  const handleClose = () => {
    navigate('/brand');
  };

  const nextStep = () => {
    switch (currentStep) {
      case 'BRAND_CREATION':
        setCurrentStep('AGENT_CREATION');
        break;
      case 'AGENT_CREATION':
        setCurrentStep('AGENT_VISUAL');
        break;
      case 'AGENT_VISUAL':
        setCurrentStep('TEST_DEVICE');
        break;
      case 'TEST_DEVICE':
        setCurrentStep('REVIEW');
        break;
      case 'REVIEW':
        handleClose();
        break;
      default:
        setCurrentStep('BRAND_CREATION');
    }
  };

  const prevStep = () => {
    switch (currentStep) {
      case 'AGENT_CREATION':
        setCurrentStep('BRAND_CREATION');
        break;
      case 'AGENT_VISUAL':
        setCurrentStep('AGENT_CREATION');
        break;
      case 'TEST_DEVICE':
        setCurrentStep('AGENT_VISUAL');
        break;
      case 'REVIEW':
        setCurrentStep('TEST_DEVICE');
        break;
      default:
        setCurrentStep('BRAND_CREATION');
    }
  };

  const handleBrandComplete = (complete: boolean) => {
    setBrandComplete(complete);
  };

  const handleAgentComplete = (complete: boolean) => {
    setAgentComplete(complete);
  };

  const isNextDisabled = () => {
    switch (currentStep) {
      case 'BRAND_CREATION':
        return !brandComplete;
      case 'AGENT_CREATION':
        // Check if agent creation fields are filled
        return !agentComplete;
      case 'AGENT_VISUAL':
        // Check if agent visuals fields are filled
        return !agentVisualsComplete;
      case 'TEST_DEVICE':
        // Check if test device is set
        return !testDevicesComplete; // Replace with actual validation logic
      case 'REVIEW':
        // Check if review is complete
        return false; // Replace with actual validation logic
      default:
        return true;
    }
  };

  const updateField = (key: string, value: any) => {
    console.log(`Updating field ${key} with value:`, value);
  };

  const getFieldValue = (key: string) => {
    // This function would return the current value for the given key
    // For example, if you have a state object for brand or agent data, you would return the value from there
    return '';
  };

  const getTtitle = () => {
    switch (currentStep) {
      case 'BRAND_CREATION':
        return BrandTitile;
      case 'AGENT_CREATION':
        return AgentTitile;
      case 'AGENT_VISUAL':
        return AgentVisualTtile;
      case 'TEST_DEVICE':
        return TestDeviceTitle;
      case 'REVIEW':
        return ReviewTitle;
    }
  };

  const getDescription = () => {
    switch (currentStep) {
      case 'BRAND_CREATION':
        return BrandDescription;
      case 'AGENT_CREATION':
        return AgentDescription;
      case 'AGENT_VISUAL':
        return AgentVisualDescription;
      case 'TEST_DEVICE':
        return TestDeviceDescription;
      case 'REVIEW':
        return ReviewDescription;
    }
  };

  return (
    <div className="campaign-page-container">
      <div
        className={`campaign-card w-full transition-all duration-300 p-[17px] !overflow-visible`}
      >
        <div className="relative">
          <div className="clear-both">
            <div className="flex items-center space-x-2 justify-between">
              <div className="w-11/12">
                <h1 className="font-semibold leading-none text-base inline mr-2 ">
                  [{STEPS.indexOf(currentStep)}] {getTtitle()}
                </h1>
                <Badge variant="default" className="rounded-full">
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
            <div className="text-sm mb-2 float-none text-neutral-400 mt-2">
              <div className="text-sm">{getDescription()}</div>
            </div>
            <Separator className="my-3" />
            <div className="text-sm mb-2 float-none  mt-2">
              {currentStep === 'BRAND_CREATION' && (
                <>
                  <BrandCreationStep
                    nextStep={nextStep}
                    prevStep={() => {}}
                    brandID={null}
                    handleBrandComplete={handleBrandComplete}
                    brandData={brandData}
                    setBrandData={setBrandData}
                  />
                  <Separator className="my-3" />
                  <StepNavigation
                    noBackButton={true}
                    onNext={nextStep}
                    onBack={() => null}
                    isNextDisabled={isNextDisabled()}
                  />
                </>
              )}
              {currentStep === 'AGENT_CREATION' && (
                <>
                  <AgentSetupStep
                    handleAgentComplete={handleAgentComplete}
                    agentData={agentData}
                    setAgentData={setAgentData}
                  />
                  <Separator className="my-3" />
                  <StepNavigation
                    onBack={prevStep}
                    onNext={nextStep}
                    isNextDisabled={isNextDisabled()}
                  />
                </>
              )}
              {currentStep === 'AGENT_VISUAL' && (
                <>
                  <AgentVisualsStep
                    agentVisualsData={agentVisualsData}
                    setAgentVisualsData={setAgentVisualsData}
                    handleAgentVisualsComplete={setAgentVisualsComplete}
                  />
                  <Separator className="my-3" />
                  <StepNavigation
                    onBack={prevStep}
                    onNext={nextStep}
                    isNextDisabled={isNextDisabled()}
                  />
                </>
              )}
              {currentStep === 'TEST_DEVICE' && (
                <>
                  <TestDevicesStep
                    brandID={null}
                    agentID={null}
                    testDevicesData={testDevicesData}
                    setTestDevicesData={setTestDevicesData}
                    handleTestDevicesComplete={setTestDevicesComplete}
                  />
                  <Separator className="my-3" />
                  <StepNavigation
                    onBack={prevStep}
                    onNext={nextStep}
                    isNextDisabled={isNextDisabled()}
                  />
                </>
              )}
              {currentStep === 'REVIEW' && (
                <>
                  <ReviewStep
                    brandID={null}
                    agentID={null}
                    brandData={[]}
                    agentData={[]}
                    agentVisualsData={[]}
                    testDevicesData={[]}
                  />
                  <Separator className="my-3" />
                  <StepNavigation
                    onBack={prevStep}
                    onNext={nextStep}
                    isNextDisabled={isNextDisabled()}
                  />
                </>
              )}
            </div>

            <div className="absolute top-6 right-6"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default BrandAgentCreation;
