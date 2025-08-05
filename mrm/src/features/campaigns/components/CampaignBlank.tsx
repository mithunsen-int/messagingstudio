
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LayoutTemplate } from "lucide-react";

const CampaignBlank: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-[743px]">
      <img
        src="/campaign/blank.svg"
        alt="Campaign Blank"
        className="w-[210px] h-[135px] mb-6"
      />
      <div className="w-[327px]">
        <p className="text-[#222] font-[PP\ Neue\ Montreal] text-base text-center">
          To launch a design to a list of users, create a campaign with your
          requirements.
        </p>
      </div>
      <Button
        className="mt-4 px-3 py-2"
        onClick={() => navigate("/design/view-templates")}
      >
        <LayoutTemplate />
        View templates
      </Button>
    </div>
  );
};

export default CampaignBlank;
