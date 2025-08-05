import React from 'react';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow 
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { 
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
  ColumnDef
} from '@tanstack/react-table';
import { ChevronDown, ChevronUp, MoreHorizontal, Trash, RefreshCw } from 'lucide-react';

// Define the data type
export type PhoneNumber = {
  id: string;
  rbm_enabled: boolean;
  number: string;
  country: string;
}

// Define action types
export type RowAction = 'delete' | 'rerun-scan';
export type BulkAction = 'delete-selected' | 'rerun-scan-selected';

// Define props for the component
interface RBMNumbersTableProps {
  data: PhoneNumber[];
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  rowSelection: Record<string, boolean>;
  setRowSelection: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onRowAction?: (rowId: string, action: RowAction) => void;
  onBulkAction?: (selectedIds: string[], action: BulkAction) => void;
  tableDataPlaceholder?: string;
}

export default function RBMNumbersTable({
  data,
  sorting,
  setSorting,
  rowSelection,
  setRowSelection,
  onRowAction,
  onBulkAction,
  tableDataPlaceholder = "No results found."
}: RBMNumbersTableProps) {

  const selectedIds = Object.keys(rowSelection);
  const hasSelection = selectedIds.length > 0;

  // Define columns
  const columns: ColumnDef<PhoneNumber>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
              ? "indeterminate"
              : false
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="ml-2"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="ml-2"
        />
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'rbmEnabled',
      header: 'RBM-Enabled',
      cell: ({ row }) => {
        return <div className="px-4">{row.original.rbm_enabled ? 'Yes' : 'No'}</div>;
      },
    },
    {
      accessorKey: 'number',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-1 px-0 font-semibold"
          >
            Numbers
            {column.getIsSorted() === "asc" ? (
              <ChevronUp className="h-4 w-4" />
            ) : column.getIsSorted() === "desc" ? (
              <ChevronDown className="h-4 w-4" />
            ) : null}
          </Button>
        );
      },
    },
    {
      accessorKey: 'country',
      header: 'Country',
    },
    {
      id: 'actions',
      header: () => {
        return (
          <div className="text-right pr-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild disabled={!hasSelection}>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={!hasSelection ? "opacity-50 cursor-not-allowed" : ""}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem 
                  onClick={() => onBulkAction && onBulkAction(selectedIds, 'delete-selected')}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Trash className="h-4 w-4" />
                  Delete Selected
                </DropdownMenuItem>
                {/* <DropdownMenuItem 
                  onClick={() => onBulkAction && onBulkAction(selectedIds, 'rerun-scan-selected')}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  Rerun Scan on selected
                </DropdownMenuItem> */}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      cell: ({ row }) => (
        <div className="text-right pr-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                onClick={() => onRowAction && onRowAction(row.original.id, 'delete')}
                className="flex items-center gap-2 cursor-pointer"
              >
                <Trash className="h-4 w-4" />
                Delete Number
              </DropdownMenuItem>
              {/* <DropdownMenuItem 
                onClick={() => onRowAction && onRowAction(row.original.id, 'rerun-scan')}
                className="flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                Rerun Scan
              </DropdownMenuItem> */}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      rowSelection,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                {tableDataPlaceholder}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}