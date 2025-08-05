import React, { useEffect } from 'react';
import { Label } from '@/components/ui/label';
import TooltipComponent from '@/components/common/TooltipComponent';
import { Separator } from '@/components/ui/separator';
import SelectSearch from '@/components/ui/select-search';

interface BrandSelectionStepProps {
  brand: string;
  setBrand: (brand: string) => void;
  setBrandComplete?: (complete: boolean) => void;  
}

const BrandSelection: React.FC<BrandSelectionStepProps> = ({ 
  brand,
  setBrand,
  setBrandComplete = (complete: boolean) => {},
 }) => {
  const [brands, setBrands] = React.useState<Array<{ value: string; label: string }>>([]);

  useEffect(() => {
    // Simulate fetching brands from an API
    const fetchedBrands = [
      { value: 'brand1', label: 'Brand 1' },
      { value: 'brand2', label: 'Brand 2' },
      { value: 'brand3', label: 'Brand 3' },
    ];
    setBrands(fetchedBrands);
  }, []);

  useEffect(() => {
    const isComplete = Boolean(brand?.trim());
    setBrandComplete(isComplete);
  }, [brand, setBrandComplete]);

  return (
    <div className="space-y-6">
      <div className="space-y-4 mb-1">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="brand-privacy-policy"
              className="text-sm font-medium leading-5 text-slate-900"
            >
              Choose RBM Brand ID*
            </Label>
            <TooltipComponent text={'Agent Region'} />
          </div>
          <div className="flex space-x-2">
            <SelectSearch
              options={brands}
              value={brand}
              onValueChange={(value) => {
                setBrand(value);
              }}
              placeholder="Select Brand"
              searchPlaceholder="Search Brand..."
              className="text-sm font-normal leading-6 text-foreground font-['Inter'] w-full"
              emptyMessage="No Brand match your search."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandSelection;
