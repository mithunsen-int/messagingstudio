import React, { useState } from "react";
import { Label } from "@/components/ui/label";

import { Input } from "@/components/ui/input";
import TooltipComponent from "@/components/common/TooltipComponent";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button";

interface BrandSetupStepProps {
  brandData: Array<{ key: string; value: any }>;
  updateField: (key: string, value: any) => void;
  getFieldValue: (key: string) => any;
}

const BrandSetupStep: React.FC<BrandSetupStepProps> = ({
  brandData,
  updateField,
  getFieldValue,
}) => {
  const selectedAgent = getFieldValue("agentId");

  return (
    <div className="space-y-6">
      <div className="space-y-4 mb-1">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-name" className="block text-sm font-medium">
              RBM Agent ID*
            </Label>
            <TooltipComponent text={"RBM Agent ID"} />
          </div>
          <div className="flex space-x-2">
            <Input
              id="brand-name"
              value={getFieldValue("agentId") ?? ""}
              onChange={(e) => updateField("agentId", e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-description">Or Select an RBM Agent ID*</Label>
            <TooltipComponent text={"Select an RBM Agent ID"} />
          </div>
          <Select
            value={selectedAgent}
            onValueChange={(val) => updateField("agentId", val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="agent_1">agent_1</SelectItem>
              <SelectItem value="agent_2">agent_2</SelectItem>
              <SelectItem value="agent_3">agent_3</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};
export const BrandSetupStepDescription = (
  <div className="text-sm">
    RBM (Rich Business Messaging) is Google's upgraded SMS experience that lets businesses send interactive, branded messages—like images, buttons, and carousels—right to a user's default messaging app.
    <div className="h-5"></div>
    <span className="font-bold">Don't have an RBM Agent?</span> Learn more <a className="border-b text-neutral-400 cursor-pointer">here</a>, or <a className="border-b text-neutral-400 cursor-pointer">contact</a> <a className="border-b text-neutral-400 cursor-pointer">support</a> to get a help with a setup for your campaign.
  </div>
);

export default BrandSetupStep;
