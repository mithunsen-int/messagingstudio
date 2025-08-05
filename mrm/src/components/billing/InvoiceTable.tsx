import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpDown, Download } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InvoiceTableProps } from '@/screens/Billing/Billing.type';
import { format } from 'date-fns';
import { BillingApi } from '@/utils/billingApi';

type SortDirection = 'asc' | 'desc' | null;

interface SortableHeaderProps {
  label: string;
  field: string;
  currentSort: { field: string; direction: SortDirection };
  onSort: (field: string, direction: SortDirection) => void;
}

const SortableHeader = ({ label, field, currentSort, onSort }: SortableHeaderProps) => {
  const isActive = currentSort.field === field;
  const direction = isActive ? currentSort.direction : null;

  const toggleSort = () => {
    let next: SortDirection;
    if (direction === 'asc') next = 'desc';
    else if (direction === 'desc') next = null;
    else next = 'asc';

    onSort(field, next);
  };

  return (
    <th
      onClick={toggleSort}
      className={`cursor-pointer select-none text-left py-3 ${
        field === '_id' ? 'pl-4 pr-2' : field === 'actions' ? 'pr-4 pl-2' : 'px-2'
      } font-medium text-gray-700 hover:text-black`}
    >
      <div className="flex items-center">
        {label} &nbsp;
        <ArrowUp className={`w-4 h-4 ${direction === 'asc' ? 'text-black' : 'text-gray-400'}`} />
        <ArrowDown className={`w-4 h-4 ${direction === 'desc' ? 'text-black' : 'text-gray-400'}`} />
      </div>
    </th>
  );
};

const InvoiceTable: React.FC<InvoiceTableProps> = ({
  invoiceData,
  pagination,
  totalPaid,
  totalUnpaid,
  onNextPage,
  onPreviousPage,
  onFilterInvoiceType,
  onSearch,
  onSort,
}) => {
  const [filterInvoiceType, setFilterInvoiceType] = useState('all'); // all, paid, unpaid
  const [sort, setSort] = useState<{ field: string; direction: 'asc' | 'desc' | null }>({
    field: 'date',
    direction: 'desc',
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const headers = [
    { label: 'Invoice ID', field: '_id' },
    { label: 'Date', field: 'date' },
    { label: 'Purpose', field: 'subscriptionId' },
    { label: 'Amount $', field: 'amount' },
    { label: 'Status', field: 'status' },
  ];

  const formatDate = (timestamp: number) => {
    return format(new Date(timestamp * 1000), 'dd.MM.yyyy');
  };

  const handleDownloadPdf = (invoiceId: string, url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${invoiceId}.pdf`); // Optional: suggested filename
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  let invoiceLabel = `All Invoices [${pagination.totalItems}]`;
  if (filterInvoiceType === 'paid') {
    invoiceLabel = `Paid Invoices [${totalPaid}]`;
  } else if (filterInvoiceType === 'unpaid') {
    invoiceLabel = `Unpaid Invoices [${totalUnpaid}]`;
  }

  const handleFilterInvoiceType = (type: string) => {
    setFilterInvoiceType(type);
    onFilterInvoiceType(type);
  };

  const onInputChange = (e) => {
    const value = e.target.value;

    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      console.log('Searching for:', value);
      onSearch(value);
      // Perform search logic here
    }, 700);
  };

  const formatPrice = (price: number, currency: string) => {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    });

    return formatter.format(price);
  };

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current); // cleanup on unmount
  }, []);

  const handleSort = (field: string, direction: 'asc' | 'desc' | null) => {
    setSort({ field, direction });
    onSort(field, direction);
  };

  return (
    <div className="rounded-md border overflow-hidden">
      <div className="flex flex-row items-center justify-between mb-4 px-6 pt-4">
        <Input
          type="text"
          ref={inputRef}
          placeholder="Search all invoices & amounts..."
          className="w-full text-sm mr-2 h-10"
          onChange={onInputChange}
        />
        <div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                {invoiceLabel}
                <svg className="inline ml-1 w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <path
                    d="M7 10l5 5 5-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-64 border-gray-200 rounded-md border border-border shadow-md"
              align="end"
            >
              <DropdownMenuItem onClick={() => handleFilterInvoiceType('all')}>
                All Invoices [{pagination.totalItems}]
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilterInvoiceType('paid')}>
                Paid Invoices [{totalPaid}]
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilterInvoiceType('unpaid')}>
                Unpaid Invoices [{totalUnpaid}]
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="px-6">
        <div className=" rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                {headers.map((h) => (
                  <SortableHeader
                    key={h.field}
                    label={h.label}
                    field={h.field}
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ))}
              </tr>
            </thead>
            <tbody>
              {invoiceData
                .map((row) => (
                  <tr className="border-t" key={row._id}>
                    <td className="pr-2 pl-4 py-3">{row._id.slice(-8)}</td>
                    <td className="px-2 py-3">{formatDate(row.date)}</td>
                    <td className="px-2 py-3">{row.subscriptionId ? 'Subscription' : 'Wallet'}</td>
                    <td className="px-2 py-3">
                      {row.amount && row.currency
                        ? formatPrice(row.amount, row.currency)
                        : `$${row.amount}`}
                    </td>
                    <td className="px-2 py-3">{row.status}</td>
                    <td className="pl-2 pr-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24">
                              <circle cx="12" cy="12" r="2" fill="currentColor" />
                              <circle cx="19" cy="12" r="2" fill="currentColor" />
                              <circle cx="5" cy="12" r="2" fill="currentColor" />
                            </svg>
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          className="w-40 border-gray-200 rounded-md border border-border shadow-md"
                          align="end"
                        >
                          <DropdownMenuItem
                            onClick={() => handleDownloadPdf(row._id, row.invoicePdf)}
                          >
                            <Download />
                            Download
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex justify-between items-center mt-3 text-xs text-gray-500 px-6 pb-4">
        <span>
          {pagination.currentPage} of {pagination.totalPages} pages.
        </span>
        <div className="flex gap-1">
          <button
            className="border rounded px-2 py-2 disabled:opacity-70"
            disabled={pagination.currentPage === 1}
            onClick={onPreviousPage}
          >
            <ArrowLeft size={14} />
          </button>
          <button
            className="border rounded px-2 py-2 disabled:opacity-70"
            disabled={pagination.currentPage === pagination.totalPages}
            onClick={onNextPage}
          >
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceTable;
