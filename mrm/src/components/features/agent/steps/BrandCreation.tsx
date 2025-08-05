import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Label } from '@/components/ui/label';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import TooltipComponent from '@/components/common/TooltipComponent';
import FileUpload from '@/components/common/FileUpload';
import { Brand } from '@/types/customBrand';
import { Separator } from '@/components/ui/separator';
import StepNavigation from '../../campaign/StepNavigation';
import { brandService } from '@/services/brandService';

interface BrandCreationStepProps {
  nextStep: () => void;
  prevStep: () => void;
  brandID?: string | null;
  handleBrandComplete?: (complete: boolean) => void;
  brandData?: Brand;
  setBrandData?: (data: Brand) => void;
}

const BrandCreationStep: React.FC<BrandCreationStepProps> = ({
  brandID = null,
  nextStep,
  prevStep,
  handleBrandComplete = (complete: boolean) => {},
  brandData,
  setBrandData = (data: Brand) => {},
}) => {


  const [imageFile, setImageFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'create' | 'edit'>(brandID ? 'edit' : 'create');
  const isNextDisabled =
    !brandData.name || !brandData.description || !brandData.website || !brandData.logo;

  useEffect(() => {
    if (brandID) {
      console.log('Editing brand with ID:', brandID);
      // Fetch existing brand data if brandID is provided
      brandService.getBrand(brandID).then((data) => {
        setBrandData(data);
      });
    }
  }, [brandID]);

  useEffect(() => {
    const isComplete =
      Boolean(brandData.name?.trim()) &&
      Boolean(brandData.description?.trim()) &&
      Boolean(brandData.website?.trim()) &&
      Boolean(brandData.logo); // assuming logo is a file or URL

    handleBrandComplete(isComplete);
  }, [brandData, handleBrandComplete]);

  const nextStepImp = () => {
    handleSubmit();
    nextStep();
  };

  const handleSubmit = async () => {
    if (mode === 'create') {
      // Create new brand
      try {
        const response = await brandService.createBrand(brandData);
        console.log('Brand created successfully:', response);
        nextStep();
      } catch (error) {
        console.error('Error creating brand:', error);
      }
    }
    if (mode === 'edit') {
      // Update existing brand
      try {
        const response = await brandService.updateBrand(brandID, brandData);
        console.log('Brand updated successfully:', response);
        nextStep();
      } catch (error) {
        console.error('Error updating brand:', error);
      }
    }
  };

  return (
    <div className="space-y-6 ">
      <div className="space-y-4 mb-1">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-name" className="text-sm font-medium leading-5 text-slate-900">
              Brand Name*
            </Label>
            <TooltipComponent text={'Brand Name'} />
          </div>
          <div className="flex space-x-2">
            <Input
              id="brand-name"
              value={brandData.name ?? ''}
              onChange={(e) => setBrandData({ ...brandData, name: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="brand-description"
              className="text-sm font-medium leading-5 text-slate-900"
            >
              Brand Description*
            </Label>
            <TooltipComponent text={'Brand Description'} />
          </div>
          <div className="flex space-x-2">
            <Textarea
              id="brand-description"
              value={brandData.description ?? ''}
              onChange={(e) => setBrandData({ ...brandData, description: e.target.value })}
              rows={3}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-website" className="text-sm font-medium leading-5 text-slate-900">
              Brand Website*
            </Label>
            <TooltipComponent text={'Brand Website'} />
          </div>
          <div className="flex space-x-2">
            <Input
              id="brand-website"
              value={brandData.website ?? ''}
              onChange={(e) => setBrandData({ ...brandData, website: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-logo" className="text-sm font-medium leading-5 text-slate-900">
              Brand Logo*
            </Label>
            <TooltipComponent text={'Brand Privacy Policy URL'} />
          </div>
          <div className="flex space-x-2">
            <FileUpload
              fileType=".png,.jpg,.jpeg"
              instantUpload={false}
              className="w-full"
              placeHolder=".png or .jpg accepted"
              selectedFile={imageFile}
              uploadedUrl={brandData.logo ?? ''}
              onFileSelect={(file: File) => {
                setImageFile(file);
                const reader = new FileReader();
                reader.onloadend = () => {
                  setBrandData({ ...brandData, logo: reader.result as string });
                };
                reader.readAsDataURL(file);
              }}
              onClear={() => {
                setImageFile(null);
                setBrandData({ ...brandData, logo: '' });
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="brand-privacy-policy"
              className="text-sm font-medium leading-5 text-slate-900"
            >
              Brand Privacy Policy URL
            </Label>
            <TooltipComponent text={'Brand Privacy Policy URL'} />
          </div>
          <div className="flex space-x-2">
            <Input
              id="brand-privacy-policy"
              value={brandData.privacyPolicy ?? ''}
              onChange={(e) => setBrandData({ ...brandData, privacyPolicy: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-terms" className="text-sm font-medium leading-5 text-slate-900">
              Brand Terms of Service URL
            </Label>
            <TooltipComponent text={'Brand Terms of Service URL'} />
          </div>
          <div className="flex space-x-2">
            <Input
              id="brand-terms"
              value={brandData.termsOfService ?? ''}
              onChange={(e) => setBrandData({ ...brandData, termsOfService: e.target.value })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
export const BrandCreationStepDescription = (
  <div className="text-sm">
    All agents created via this flow are managed via Out There Media. If you would like to manage
    your own Agents, please go to the{' '}
    <Link
      to={'#'}
      className="text-sm font-normal leading-5 text-neutral-400 underline font-['Inter']"
    >
      RBM console
    </Link>{' '}
    to create one.
  </div>
);

export default BrandCreationStep;
