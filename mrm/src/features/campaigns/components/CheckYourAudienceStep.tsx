import { Input } from '@/components/ui/input';
import React, { useEffect, useState } from 'react';
import StepNavigation from './StepNavigation';

import RBMNumbersTable, {
  BulkAction,
  PhoneNumber,
  RowAction,
} from '@/components/features/campaign/RBMNumbersTable';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { useAudienceProgress } from '@/hooks/useAudienceProgress';
import { AudienceService } from '@/services/audienceService';
import { SortingState } from '@tanstack/react-table';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useAudienceStatsById,
  useDeleteMsisdnFromAudience,
  usePaginatedAudiences,
} from '../hooks/useCampaign';
import { useCampaignStore } from '../store/campaignStore';
import { QueryParams } from '../types/campaign.types';

interface CheckYourAudienceStepProps {
  onNext: () => void;
  onBack: () => void;
}

const CheckYourAudienceStep: React.FC<CheckYourAudienceStepProps> = ({ onNext, onBack }) => {
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: 1,
    limit: 20,
  });
  const [totalPages, setTotalPages] = useState<number>(1);
  const [audianceUploadStatus, setAudianceUploadStatus] = useState<string>('processing');
  const campaign = useCampaignStore((state) => state.campaign);
  const {
    data: paginatedPhoneNumbers,
    isLoading,
    refetch: refetchPaginatedAudiences,
  } = usePaginatedAudiences(
    campaign.audience?._id,
    queryParams,
    audianceUploadStatus === 'completed',
  );

  const { data: audienceStats } = useAudienceStatsById(
    campaign.audience?._id || '',
    audianceUploadStatus === 'completed',
  );

  const { mutate: deleteMsisdnFromAudience } = useDeleteMsisdnFromAudience();

  useEffect(() => {
    if (audianceUploadStatus === 'completed') {
      refetchPaginatedAudiences();
    }
  }, [queryParams, audianceUploadStatus, refetchPaginatedAudiences]);

  // Filter states
  const [filter, setFilter] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [countryFilter, setCountryFilter] = useState<string>('');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  // Phone numbers state
  const [originalPhoneNumbers, setOriginalPhoneNumbers] = useState<PhoneNumber[]>([]);
  const [filteredPhoneNumbers, setFilteredPhoneNumbers] = useState<PhoneNumber[]>([]);

  // Table state
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});

  const progress = useAudienceProgress(campaign.audience?._id || null);

  const audianceService = AudienceService.getInstance();

  const getAudianceStatus = async () => {
    const audianceId = campaign?.audience?._id ?? '';
    const audiance = await audianceService.getAudianceById(audianceId);
    return audiance.status;
  };

  useEffect(() => {
    if (paginatedPhoneNumbers) {
      setTotalPages(Math.ceil(paginatedPhoneNumbers.meta.total / queryParams.limit));
    }
  }, [paginatedPhoneNumbers]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (progress?.status === 'completed') {
      setAudianceUploadStatus('completed');
      refetchPaginatedAudiences();
    } else if (progress === null) {
      interval = setInterval(async () => {
        console.log('Checking audience status...');
        const status = await getAudianceStatus();
        if (status === 'completed') {
          setAudianceUploadStatus('completed');
          refetchPaginatedAudiences();
          if (interval) clearInterval(interval);
        }
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [progress, refetchPaginatedAudiences, audianceUploadStatus]);

  // Apply filters whenever filter criteria change
  useEffect(() => {
    if (!paginatedPhoneNumbers) return;

    if (selectedFilter && selectedFilter !== 'all' && selectedFilter !== 'country') {
      setQueryParams((prev) => ({
        ...prev,
        page: 1,
        filter: selectedFilter,
      }));
    } else if (countryFilter && selectedFilter === 'country') {
      setQueryParams((prev) => ({
        ...prev,
        page: 1,
        filter: selectedFilter,
        country: countryFilter,
      }));
    } else {
      setQueryParams((prev) => ({
        ...prev,
        page: 1,
        filter: '',
        country: '',
      }));
    }
  }, [selectedFilter, countryFilter]);

  useEffect(() => {
    if (!filter) {
      setQueryParams((prev) => ({
        ...prev,
        page: 1,
        search: '',
      }));
    }

    const handler = setTimeout(() => {
      const lowerFilter = filter.toLowerCase();
      setQueryParams((prev) => ({
        ...prev,
        page: 1,
        search: lowerFilter,
      }));
    }, 400);

    return () => clearTimeout(handler);
  }, [filter]);

  // delete phone number from original and filtered arrays
  const deleteMsisdnfromApi = (audienceId: string, msisdn: string[]) => {
    deleteMsisdnFromAudience({ audienceId, msisdn, params: queryParams });
  };

  // Handle row actions
  const handleRowAction = (rowId: string, action: RowAction) => {
    console.log(`Row action: ${action} for row ID: ${rowId}`);
    switch (action) {
      case 'delete':
        deleteMsisdnfromApi(
          campaign.audience?._id || '',
          paginatedPhoneNumbers.data.flat().find((num) => num.id === rowId)?.number
            ? [paginatedPhoneNumbers.data.flat().find((num) => num.id === rowId)?.number]
            : [],
        );
        break;
      case 'rerun-scan':
        console.log(`Rerunning scan for number with id: ${rowId}`);
        const number = filteredPhoneNumbers.find((n) => n.id === rowId);
        console.log(`Rerun scan for number: ${number?.number}`);
        break;
    }
  };

  // Handle bulk actions
  const handleBulkAction = (selectedIds: string[], action: BulkAction) => {
    switch (action) {
      case 'delete-selected':
        console.log(`Deleting numbers with ids: ${selectedIds.join(', ')}`);

        // Get the actual phone number objects for the selected rows
        const selectedNumbers = selectedIds.map((id) => {
          const index = parseInt(id);
          return paginatedPhoneNumbers[index];
        });

        deleteMsisdnfromApi(
          campaign.audience?._id || '',
          selectedNumbers.map((num) => num.number),
        );

        setRowSelection({});

        console.log(`Deleted ${selectedIds.length} number(s)`);
        break;

      case 'rerun-scan-selected':
        console.log(`Rerunning scan for numbers with ids: ${selectedIds.join(', ')}`);

        // Get the actual phone numbers for selected rows
        const numbersToScan = selectedIds
          .map((id) => {
            const index = parseInt(id);
            return paginatedPhoneNumbers[index]?.number;
          })
          .filter(Boolean)
          .join(', ');

        console.log(`Rerun scan for numbers: ${numbersToScan}`);
        break;
    }
  };

  // Pagination controls
  const goToNextPage = () => {
    if (queryParams.page < totalPages) {
      setQueryParams((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const goToPreviousPage = () => {
    if (queryParams.page > 1) {
      setQueryParams((prev) => ({ ...prev, page: prev.page - 1 }));
    }
  };

  // Handle next step
  const handleNext = () => {
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Filter numbers..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="flex-1"
          />

          <DropdownMenu open={filterMenuOpen} onOpenChange={setFilterMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-auto justify-between">
                {selectedFilter === 'all' && `All Numbers [${audienceStats?.totalNumbers || 0}]`}
                {selectedFilter === 'rbm' &&
                  `Only RBM Numbers [${audienceStats?.rbmEnabledNumbers || 0}]`}
                {selectedFilter === 'non-rbm' &&
                  `Non-RBM Numbers [${audienceStats?.nonRbmEnabledNumbers || 0}]`}
                {selectedFilter === 'country' && `Country: ${countryFilter}`}
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-full">
              <DropdownMenuItem onClick={() => setSelectedFilter('all')}>
                All Numbers [{audienceStats?.totalNumbers || 0}]
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedFilter('rbm')}>
                Only RBM Numbers [{audienceStats?.rbmEnabledNumbers || 0}]
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedFilter('non-rbm')}>
                Non-RBM Numbers [{audienceStats?.nonRbmEnabledNumbers || 0}]
              </DropdownMenuItem>

              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <div className="flex justify-between w-full items-center">Filter by Country</div>
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    {audienceStats?.countries.map((country) => (
                      <DropdownMenuItem
                        key={country}
                        onClick={() => {
                          setSelectedFilter('country');
                          setCountryFilter(country);
                        }}
                      >
                        {country}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <p className="text-gray-500 text-center text-sm">Loading phone numbers...</p>
          </div>
        ) : (
          <div className="border rounded-md">
            {paginatedPhoneNumbers?.data.length > 0 && (
              <RBMNumbersTable
                data={paginatedPhoneNumbers?.data.flat()}
                sorting={sorting}
                setSorting={setSorting}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                onRowAction={handleRowAction}
                onBulkAction={handleBulkAction}
                tableDataPlaceholder={audianceUploadStatus === 'processing' ? 'Processing...' : ''}
              />
            )}

            <div className="flex items-center justify-between p-4 border-t">
              <div className="text-sm text-gray-500">
                {paginatedPhoneNumbers?.data?.length > 0
                  ? `${queryParams.page} of ${totalPages} pages (${paginatedPhoneNumbers?.data?.length} numbers)`
                  : ''}
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToPreviousPage}
                  disabled={queryParams.page <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToNextPage}
                  disabled={queryParams.page >= totalPages}
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Separator className="my-4" />

      {/* Navigation Buttons */}
      <StepNavigation
        onBack={onBack}
        onNext={handleNext}
        isNextDisabled={paginatedPhoneNumbers?.data?.length === 0}
      />
    </div>
  );
};

export default CheckYourAudienceStep;
