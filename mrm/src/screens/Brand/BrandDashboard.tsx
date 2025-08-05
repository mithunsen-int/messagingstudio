import StatsCard from '@/components/analytics/StatsCard';
import { Separator } from '@/components/ui/separator';

import { DataTable } from '@/components/brand/DataTable';
import Heading1 from '@/components/common/Heading1';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RowSelectionState } from '@tanstack/react-table';
import { ArrowUpRight, ChevronRight, Delete, Edit, MoreHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface AgentRecord {
  brandId: string;
  agentId: string;
  owned: string;
}

const BrandDashboard = () => {
  const navigate = useNavigate();

  const statData = [
    {
      label: 'Total Sent',
      value: '0',
      percentChange: null,
    },
    {
      label: 'Total Spent',
      value: '0',
      percentChange: null,
    },
    {
      label: 'Delivered',
      value: '0',
      percentChange: null,
    },
    {
      label: 'Conversion',
      value: '0',
      percentChange: null,
    },
  ];

  const apiData: AgentRecord[] = [];

  const headerMap = {
    brandId: 'Brand ID',
    agentId: 'Agent ID',
    owned: 'Owned?',
  } as const;

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  // const campaignService = CampaignService.getInstance();

  useEffect(() => {
    // campaignService
    //   .getCampaigns()
    //   .then((campaigns) => {
    //     setCampaignData(campaigns);
    //     if (campaigns.length > 0) {
    //       setSelectedCampaign(campaigns[0]._id);
    //     }
    //   })
    //   .catch((error) => {
    //     console.error('Failed to fetch campaigns:', error);
    //   });
  });
  //Get campaign data from CampaignService

  return (
    <div className="analytics">
      <Heading1 type="brand-dashboard" />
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

      <Separator className="my-[20px]" />

      <div className="flex flex-col gap-[16px] p-[17px] border border-neutral-200 rounded-lg bg-white">
        <div className="text-neutral-400 text-sm font-normal leading-5 font-inter">
          Manage your stored RBM Brand IDs & Agent IDs. Filter and check ownership to confirm your
          selection before proceeding to ensure your messages are sent from the correct sender
          profiles.
        </div>
        <Separator />
        <div className="flex items-center justify-between gap-[8px]">
          <div className="text-black text-lg font-semibold leading-6 font-inter flex-1">
            <Input
              type="text"
              placeholder="Search Brand or Agent ID"
              className="py-2 text-sm font-normal leading-5 font-inter"
              // onChange={(e) => setSelectedCampaign(e.target.value)}
            />
          </div>
          <div className="flex items-center">
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="All IDs [3]" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem key={'all'} value="all">
                  All IDs [3]
                </SelectItem>
                <SelectItem key={'otm'} value="otm">
                  Only OTM-Owned [2]
                </SelectItem>
                <SelectItem key={'external'} value="external">
                  Only External Owned [1]
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <DataTable
            data={apiData}
            headerMap={headerMap}
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            pageSize={3}
            renderRowActions={(row) =>
              row.owned === 'OTM' ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="w-[8px] h-[9px]" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="right" className="w-56">
                    <DropdownMenuItem onSelect={() => null}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Brand ID
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => null}>
                      <Delete className="mr-2 h-4 w-4" />
                      Delete Brand ID
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => null}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Agent ID
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => null}>
                      <Delete className="mr-2 h-4 w-4" />
                      Delete Agent ID
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Campaigns Connected</DropdownMenuLabel>
                    <DropdownMenuItem disabled>
                      Campaign One
                      <ChevronRight className="ml-auto h-4 w-4" />
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled>
                      Campaign Two
                      <ChevronRight className="ml-auto h-4 w-4" />
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Designs Connected</DropdownMenuLabel>
                    <DropdownMenuItem disabled>
                      Design One
                      <ChevronRight className="ml-auto h-4 w-4" />
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled>
                      Design Two
                      <ChevronRight className="ml-auto h-4 w-4" />
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : row.owned === 'External' ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="w-[8px] h-[9px]" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="right" className="w-56">
                    <DropdownMenuItem onSelect={() => null}>
                      <Delete className="mr-2 h-4 w-4" />
                      Remove Agent ID
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => null}>
                      <ArrowUpRight className="mr-2 h-4 w-4" />
                      Open RBM Console
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Campaigns Connected</DropdownMenuLabel>
                    <DropdownMenuItem disabled>
                      Campaign One
                      <ChevronRight className="ml-auto h-4 w-4" />
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Designs Connected</DropdownMenuLabel>
                    <DropdownMenuItem disabled>
                      Design One
                      <ChevronRight className="ml-auto h-4 w-4" />
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="w-[8px] h-[9px]" />
                </Button>
              )
            }
          />
        </div>

        <div className="mx-auto w-full border-slate-100 mt-[16px] mb-[16px] border-t" />

        <div className="flex flex-col gap-[8px]">
          <Button
            className="w-full font-medium bg-black text-white transition-all"
            variant={'ghost'}
            onClick={() => navigate('/brand/create-brand-agent')}
          >
            Create New RBM Brand & Agent
          </Button>
          <Button
            className="w-full font-medium bg-black text-white transition-all"
            variant={'ghost'}
            onClick={() => navigate('/brand/create-agent')}
          >
            Create Agent (Brand ID Exists)
          </Button>
          <Button
            className="w-full font-medium bg-black text-white transition-all"
            variant={'ghost'}
            onClick={() => navigate('/brand/add-own-agent-id')}
          >
            Add Your Own Agent ID
          </Button>
        </div>
      </div>

      <Separator className="my-[20px]" />
    </div>
  );
};

export default BrandDashboard;
