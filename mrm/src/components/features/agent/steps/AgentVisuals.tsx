import React, { useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import TooltipComponent from '@/components/common/TooltipComponent';
import { Separator } from '@/components/ui/separator';
import FileUpload from '@/components/common/FileUpload';
import { Agent } from '@/types/customBrand';
interface AgentVisualsStepProps {
  brandID?: string;
  agentVisualsData?: Partial<Agent>;
  setAgentVisualsData?: (data: Partial<Agent>) => void;
  handleAgentVisualsComplete?: (complete: boolean) => void;
}

const AgentVisualsStep: React.FC<AgentVisualsStepProps> = ({
  brandID = '',
  agentVisualsData,
  setAgentVisualsData,
  handleAgentVisualsComplete  
}) => {
  const [color, setColor] = React.useState(agentVisualsData.hexUIColor || null);
  const [logoFile, setLogoFile] = React.useState<File | null>(null);
  const [heroImageFile, setHeroImageFile] = React.useState<File | null>(null);

  const handleColorChange = (color) => {
    setColor(color);
  };

  useEffect(() => {
    if (setAgentVisualsData) {
      setAgentVisualsData({
        ...agentVisualsData,
        hexUIColor: color
      });
    }
  }, [color, agentVisualsData, setAgentVisualsData]);


  useEffect(() => {
    const isComplete =
      Boolean(agentVisualsData.hexUIColor?.trim()) &&
      Boolean(agentVisualsData.logo?.trim()) &&
      Boolean(agentVisualsData.heroImage?.trim());

    handleAgentVisualsComplete(isComplete);
  }, [agentVisualsData, handleAgentVisualsComplete]);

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

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium leading-5 text-slate-900 ">HEX UI Color*</span>
            <div className="text-sm font-normal leading-5 text-slate-900 text-right relative">
              <Input
                type="text"
                value={agentVisualsData?.hexUIColor || color}
                className="w-[184px]  py-2 px-[12px] pr-[56px] uppercase"
                onChange={(e) => {
                  const newColor = e.target.value;
                  handleColorChange(newColor);
                  setAgentVisualsData({
                    ...agentVisualsData,
                    hexUIColor: newColor
                  });
                }}
              />
              <Input
                type="color"
                value={color}
                onChange={(e) => handleColorChange(e.target.value)}
                placeholder={color}
                className={`w-[24px] h-[24px] absolute top-[6px] right-[5px] cursor-pointer p-0 rounded-[4px] border-0 bg-transparent `}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-name" className="text-sm font-medium leading-5 text-slate-900">
              Upload Agent Logo*
            </Label>
            <TooltipComponent text={'Upload Agent Logo'} />
          </div>
          <div className="flex space-x-2">
            <FileUpload
              fileType=".png,.jpg,.jpeg"
              instantUpload={false}
              className="w-full"
              placeHolder=".png or .jpg accepted"
              selectedFile={logoFile || null}
              uploadedUrl={agentVisualsData.logo || ''}
              onFileSelect={(file: File) => {
                setLogoFile(file);
                const reader = new FileReader();
                reader.onloadend = () => {
                  setAgentVisualsData({ ...agentVisualsData, logo: reader.result as string });
                };
                reader.readAsDataURL(file);
              }}
              onClear={() => {
                setLogoFile(null);
                setAgentVisualsData({ ...agentVisualsData, logo: null, });
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-name" className="text-sm font-medium leading-5 text-slate-900">
              Upload Agent Hero Image*
            </Label>
            <TooltipComponent text={'Upload Agent Hero Image'} />
          </div>
          <div className="flex space-x-2">
            <FileUpload
              fileType=".png,.jpg,.jpeg"
              instantUpload={false}
              className="w-full"
              placeHolder=".png or .jpg accepted"
              selectedFile={heroImageFile || null}
              uploadedUrl={agentVisualsData.heroImage || ''}
              onFileSelect={(file: File) => {
                setHeroImageFile(file);
                const reader = new FileReader();
                reader.onloadend = () => {
                  setAgentVisualsData({ ...agentVisualsData, heroImage: reader.result as string });
                };
                reader.readAsDataURL(file);
              }}
              onClear={() => {
                setHeroImageFile(null);
                setAgentVisualsData({ ...agentVisualsData, heroImage: null });
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
export const AgentVisualsStepDescription = (
  <div className="text-sm font-normal leading-5 text-neutral-400">
    Customize your agent’s appearance with logos, colors, and images to lock in a look & feel you
    desire.
  </div>
);

export default AgentVisualsStep;
