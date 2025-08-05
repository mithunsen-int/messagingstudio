import React, { useState, useEffect } from 'react';
import StepNavigation from '@/components/features/campaign/StepNavigation';
import { Campaign } from '@/utils/campaignTypes';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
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
import RBMNumbersTable, { BulkAction, PhoneNumber, RowAction } from '../RBMNumbersTable';
import { SortingState } from '@tanstack/react-table';
import { useAudienceProgress } from '@/hooks/useAudienceProgress';
import { AudienceService } from '@/services/audienceService';

interface CheckYourAudienceStepProps {
  campaign: Partial<Campaign>;
  updateCampaign: (data: Partial<Campaign>) => void;
  onNext: () => void;
  onBack: () => void;
}

const CheckYourAudienceStep: React.FC<CheckYourAudienceStepProps> = ({
  campaign,
  updateCampaign,
  onNext,
  onBack,
}) => {
  // Extract numbers from campaign audience
  const allNumbers = campaign.audience?.numbers || [];

  // Filter states
  const [filter, setFilter] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [countryFilter, setCountryFilter] = useState<string>('');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [audianceUploadStatus, setAudianceUploadStatus] = useState<string>('processing');

  // Phone numbers state
  const [originalPhoneNumbers, setOriginalPhoneNumbers] = useState<PhoneNumber[]>([]);
  const [filteredPhoneNumbers, setFilteredPhoneNumbers] = useState<PhoneNumber[]>([]);
  const [paginatedPhoneNumbers, setPaginatedPhoneNumbers] = useState<PhoneNumber[]>([]);

  // Table state
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);

  const progress = useAudienceProgress(campaign.audience?.id || null);

  const audianceService = AudienceService.getInstance();

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredPhoneNumbers.length / itemsPerPage);
  /*
  // Initialize phone numbers from campaign audience
  useEffect(() => {
    if (allNumbers.length > 0) {
      const mappedNumbers = allNumbers.map((num, idx) => ({
        id: num,
        number: num,
        rbmEnabled: idx !== allNumbers.length - 1,
        country: "TEST" + idx,
      }));
      setOriginalPhoneNumbers(mappedNumbers);
      setFilteredPhoneNumbers(mappedNumbers);
    } else {
      setOriginalPhoneNumbers([]);
      setFilteredPhoneNumbers([]);
    }
  }, [allNumbers]);
*/

  const getAudianceStatus = async () => {
    const audianceId = campaign?.audience?.id ?? campaign?.audienceId;
    const audiance = await audianceService.getAudianceById(audianceId);
    return audiance.status;
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    const fetchNumbers = async () => {
      const audianceId = campaign?.audience?.id ?? campaign?.audienceId;
      try {
        const response = await audianceService.getNumbersByAudianceId(audianceId, 1, 20);
        setPaginatedPhoneNumbers(response || []);
        setAudianceUploadStatus('completed');
        console.log('Fetched phone numbers:', response);
      } catch (error) {
        console.error('Failed to fetch phone numbers:', error);
        setPaginatedPhoneNumbers([]);
      }
    };

    if (progress?.status === 'completed') {
      fetchNumbers();
    } else if (progress === null) {
      interval = setInterval(async () => {
        const status = await getAudianceStatus();
        if (status === 'completed') {
          setAudianceUploadStatus('completed');
          fetchNumbers();
          if (interval) clearInterval(interval);
        }
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [progress]);

  // Apply filters whenever filter criteria change
  useEffect(() => {
    // Start with the original data set
    let filtered = [...originalPhoneNumbers];
    const filterText = filter.trim().toLowerCase();

    // Apply text filter if present
    if (filterText) {
      filtered = filtered.filter((num) => num.number.toLowerCase().includes(filterText));
    }

    // Apply type filter (RBM status)
    if (selectedFilter === 'rbm') {
      filtered = filtered.filter((num) => num.rbm_enabled);
    } else if (selectedFilter === 'non-rbm') {
      filtered = filtered.filter((num) => !num.rbm_enabled);
    }

    // Apply country filter if selected
    if (selectedFilter === 'country' && countryFilter) {
      filtered = filtered.filter((num) => num.country === countryFilter);
    }

    // Update the filtered result and reset pagination
    setFilteredPhoneNumbers(filtered);
    setCurrentPage(1);
  }, [originalPhoneNumbers, filter, selectedFilter, countryFilter]);

  // Apply pagination to the filtered data
  useEffect(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredPhoneNumbers.length);
    setPaginatedPhoneNumbers(filteredPhoneNumbers.slice(startIndex, endIndex));

    // Clear row selection when page changes
    setRowSelection({});
  }, [filteredPhoneNumbers, currentPage, itemsPerPage]);


  // delete phone number from original and filtered arrays
  const deleteMsisdnfromApi = (audianceId: string, msisdn: string[]) => {
    audianceService
      .deleteMsisdnsFromAudience(audianceId, msisdn)
      .then((response) => {
        if (response.success) {
          console.log(`Deleted ${response.deletedCount} number(s) from audience ${audianceId}`);
          const filteredNumbers = paginatedPhoneNumbers.filter(
            (num) => !msisdn.includes(num.number));
              setPaginatedPhoneNumbers(filteredNumbers);
        } else {
          console.error(`Failed to delete numbers: ${response.message}`);
        }
      })
      .catch((error) => {
        console.error(`Error deleting numbers: ${error}`);
      });
  };

  // Handle row actions
  const handleRowAction = (rowId: string, action: RowAction) => {
    switch (action) {
      case 'delete':
        // Remove from both filtered and original arrays
        deleteMsisdnfromApi(
          campaign.audience?.id || '',
          paginatedPhoneNumbers.find((num) => num.id === rowId)?.number
            ? [paginatedPhoneNumbers.find((num) => num.id === rowId)?.number]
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
          campaign.audience?.id || '',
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
    if (currentPage < totalPages) {
      // setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      // setCurrentPage(currentPage - 1);
    }
  };

  // Handle next step
  const handleNext = () => {
    // Get IDs of selected numbers or all filtered numbers if none selected
    const selectedNumberIds =
      Object.keys(rowSelection).length > 0
        ? Object.keys(rowSelection).map((index) => {
            const phoneIndex = parseInt(index);
            return paginatedPhoneNumbers[phoneIndex].id;
          })
        : filteredPhoneNumbers.map((num) => num.id);

    updateCampaign({
      audience: {
        ...campaign.audience,
        numbers: selectedNumberIds,
      },
    });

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

          {/* <DropdownMenu open={filterMenuOpen} onOpenChange={setFilterMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-auto justify-between">
                {selectedFilter === "all" &&
                  `All Numbers [${originalPhoneNumbers.length}]`}
                {selectedFilter === "rbm" &&
                  `Only RBM Numbers [${
                    originalPhoneNumbers.filter((n) => n.rbmEnabled).length
                  }]`}
                {selectedFilter === "non-rbm" &&
                  `Non-RBM Numbers [${
                    originalPhoneNumbers.filter((n) => !n.rbmEnabled).length
                  }]`}
                {selectedFilter === "country" && `Country: ${countryFilter}`}
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-full">
              <DropdownMenuItem onClick={() => setSelectedFilter("all")}>
                All Numbers [{originalPhoneNumbers.length}]
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedFilter("rbm")}>
                Only RBM Numbers [
                {originalPhoneNumbers.filter((n) => n.rbmEnabled).length}]
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedFilter("non-rbm")}>
                Non-RBM Numbers [
                {originalPhoneNumbers.filter((n) => !n.rbmEnabled).length}]
              </DropdownMenuItem>

              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <div className="flex justify-between w-full items-center">
                    Filter by Country
                  </div>
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    {[
                      ...new Set(originalPhoneNumbers.map((pn) => pn.country)),
                    ].map((country) => (
                      <DropdownMenuItem
                        key={country}
                        onClick={() => {
                          setSelectedFilter("country");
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
          </DropdownMenu> */}
        </div>

        <div className="border rounded-md">
          <RBMNumbersTable
            data={paginatedPhoneNumbers}
            sorting={sorting}
            setSorting={setSorting}
            rowSelection={rowSelection}
            setRowSelection={setRowSelection}
            onRowAction={handleRowAction}
            onBulkAction={handleBulkAction}
            tableDataPlaceholder={audianceUploadStatus === 'processing' ? 'Processing...' : ''}
          />

          <div className="flex items-center justify-between p-4 border-t">
            <div className="text-sm text-gray-500">
              {filteredPhoneNumbers.length > 0
                ? `${currentPage} of ${totalPages} pages (${filteredPhoneNumbers.length} numbers)`
                : ''}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="icon"
                onClick={goToPreviousPage}
                disabled={currentPage <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={goToNextPage}
                disabled={currentPage >= totalPages}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Navigation Buttons */}
      <StepNavigation
        onBack={onBack}
        onNext={handleNext}
        isNextDisabled={paginatedPhoneNumbers.length === 0}
      />
    </div>
  );
};

export default CheckYourAudienceStep;
