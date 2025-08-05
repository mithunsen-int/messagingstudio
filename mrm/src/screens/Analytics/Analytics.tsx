import { Button } from "@/components/ui/button";
import "./Analytics.scss";
import { useNavigate } from "react-router-dom";
import {
  AlignHorizontalSpaceBetween,
  Download,
  LayoutDashboard,
} from "lucide-react";
import StatsCard from "@/components/analytics/StatsCard";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FunnelTable } from "@/components/analytics/FunnelTable";
import { CPXMetricRow, FunnelRow } from "./Analytics.type";
import { CPXTable } from "@/components/analytics/CPXTable";
import { CampaignService } from "@/services/campaignService";
import { useEffect, useState } from "react";
import { Campaign } from "@/utils/campaignTypes";
import SelectSearch from "@/components/ui/select-search";
import Heading1 from "@/components/common/Heading1";
export default function Analytics() {
  const [campaignData, setCampaignData] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<string>("");

  const navigate = useNavigate();

  const statData = [
    {
      label: "Total Sent",
      value: "0",
      percentChange: null,
    },
    {
      label: "Total Spent",
      value: "0",
      percentChange: null,
    },
    {
      label: "Delivered",
      value: "0",
      percentChange: null,
    },
    {
      label: "Conversion",
      value: "0",
      percentChange: null ,
    },
  ];

  const funnelData: FunnelRow[] = [
    {
      id: 1,
      funnel: "100%",
      stage: "Sent",
      audience: 0,
      spent: 0,
      issues: null,
    },
    {
      id: 2,
      funnel: "95%",
      stage: "Opened",
      audience: 0,
      spent: 0,
      issues: null,
    },
    {
      id: 3,
      funnel: "80%",
      stage: "Read/Typing",
      audience: 0,
      spent: 0,
      issues: null,
    },
    {
      id: 4,
      funnel: "75%",
      stage: "Conversed",
      audience: 0,
      spent: 0,
      issues: null,
    },
    {
      id: 5,
      funnel: "50%",
      stage: "Clicked",
      audience: 0,
      spent: 0,
      issues: null,
    },
    {
      id: 6,
      funnel: "45%",
      stage: "Converted",
      audience: 0,
      spent: 0,
      issues: null,
    },
    {
      id: 7,
      funnel: "0%", 
      stage: "Reported", 
      audience: 1, 
      spent: 0, 
      issues: null,
      disable: true
    },
  ];

  const cpxData: CPXMetricRow[] = [
    {
      label: "CPX Analysis",
      cpi: 0,
      cpl: 0,
      cpa: 0,
      cpc: 0,
    },
  ];

  const campaignService = CampaignService.getInstance();

  useEffect(() => {
    campaignService
      .getCampaigns()
      .then((campaigns) => {
        setCampaignData(campaigns);
        if (campaigns.length > 0) {
          setSelectedCampaign(campaigns[0]._id);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch campaigns:", error);
      });
  }, []);
  //Get campaign data from CampaignService

  return (
    <div className="analytics">
      <Heading1 type="analytics"/>
      {/* Analytics Stats Start */}
      <div className="grid grid-cols-4 gap-[20px] mb-[20px]">
        {statData.map((stat) => (
          <StatsCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            percentChange={stat.percentChange}
          />
        ))}
      </div>
      {/* Analytics Stats End */}

      <div className="flex flex-row gap-2">
        <SelectSearch
          options={campaignData.map((campaign) => ({
            value: campaign._id,
            label: campaign.title,
          }))}
          value={selectedCampaign}
          onValueChange={(value) => {
            setSelectedCampaign(value);
          }}
          placeholder="Select previous campaign..."
          searchPlaceholder="Search campaigns..."
          className="text-sm font-normal leading-6 text-foreground font-['Inter'] w-full"
          emptyMessage="No campaigns match your search."
        />

        <Button
          variant="outline"
          className="px-3 rounded-[6px] border border-black"
        >
          Compare
          <AlignHorizontalSpaceBetween className="" />
        </Button>
        <Button variant="default" className="px-3">
          Export
          <Download className="" />
        </Button>
      </div>

      <Separator className="my-[20px]" />

      <div className="my-4">
        <FunnelTable data={funnelData} />
      </div>

      <div className="">
        <CPXTable data={cpxData} />
      </div>
    </div>
  );
}
