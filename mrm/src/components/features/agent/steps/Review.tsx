import React, { useState } from "react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Check } from "lucide-react";

interface ReviewStepProps {
  brandID: string;
  agentID: string;
  brandData?: Array<{ key: string; value: any }>;
  agentData?: Array<{ key: string; value: any }>;
  agentVisualsData?: Array<{ key: string; value: any }>;
  testDevicesData?: Array<{ key: string; value: any }>;
}

const ReviewStep: React.FC<ReviewStepProps> = ({
  brandID,
  agentID,
  brandData = [],
  agentData = [],
  agentVisualsData = [],
  testDevicesData = [],
}) => {
  const [openItems, setOpenItems] = useState<string[]>([]);

  const toggleAccordion = (value: string) => {
    if (openItems.includes(value)) {
      setOpenItems(openItems.filter((item) => item !== value));
    } else {
      setOpenItems([...openItems, value]);
    }
  };

  // Helper to render key-value pairs
  const renderData = (data: Array<{ key: string; value: any }>) => (
    <div className="space-y-2">
      {data.length === 0 && (
        <div className="text-gray-400 text-sm">No data</div>
      )}
      {data.map((item) => (
        <div className="flex justify-between" key={item.key}>
          <span className="text-sm text-gray-600">{item.key}</span>
          <span className="text-sm font-medium break-all">
            {String(item.value) || "-"}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6 review-step w-full">
      <Accordion type="multiple" value={openItems} className="space-y-2">
        {/* RBM Brand Creation */}
        <AccordionItem
          value="brand-creation"
          className="accordian-item overflow-hidden"
        >
          <AccordionTrigger
            onClick={() => toggleAccordion("brand-creation")}
            className="py-3 flex items-center justify-between w-full m-0"
          >
            <div className="flex items-center">
              [<Check className="h-3 w-3" />]
              <span className="font-medium ml-1">RBM Brand Creation</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 py-3 bg-gray-50">
            {renderData(brandData)}
          </AccordionContent>
        </AccordionItem>

        {/* RBM Agent Setup */}
        <AccordionItem
          value="agent-setup"
          className="accordian-item overflow-hidden"
        >
          <AccordionTrigger
            onClick={() => toggleAccordion("agent-setup")}
            className="py-3 flex items-center justify-between w-full m-0"
          >
            <div className="flex items-center">
              [<Check className="h-3 w-3" />]
              <span className="font-medium ml-1">RBM Agent Setup</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 py-3 bg-gray-50">
            {renderData(agentData)}
          </AccordionContent>
        </AccordionItem>

        {/* RBM Agent Visuals */}
        <AccordionItem
          value="agent-visuals"
          className="accordian-item overflow-hidden"
        >
          <AccordionTrigger
            onClick={() => toggleAccordion("agent-visuals")}
            className="py-3 flex items-center justify-between w-full m-0"
          >
            <div className="flex items-center">
              [<Check className="h-3 w-3" />]
              <span className="font-medium ml-1">RBM Agent Visuals</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 py-3 bg-gray-50">
            {renderData(agentVisualsData)}
          </AccordionContent>
        </AccordionItem>

        {/* RBM Test Devices */}
        <AccordionItem
          value="test-devices"
          className="accordian-item overflow-hidden"
        >
          <AccordionTrigger
            onClick={() => toggleAccordion("test-devices")}
            className="py-3 flex items-center justify-between w-full m-0"
          >
            <div className="flex items-center">
              [<Check className="h-3 w-3" />]
              <span className="font-medium ml-1">RBM Test Devices</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 py-3 bg-gray-50">
            {renderData(testDevicesData)}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};
export const ReviewStepDescription = (
  <div className="text-sm font-normal leading-5 text-neutral-400">
    Check all your details and settings before submitting your RBM agent for
    approval, we will double check everything as well.
  </div>
);

export default ReviewStep;
