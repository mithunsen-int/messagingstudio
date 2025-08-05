import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    useReactTable,
    RowSelectionState,
    OnChangeFn,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useMemo } from "react";

interface DataTableProps<T extends Record<string, any>> {
    data: T[];
    headerMap: Record<keyof T, string>;
    rowSelection: RowSelectionState;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;
    pageSize?: number;
    renderRowActions?: (row: T) => React.ReactNode;
}

export function DataTable<T extends Record<string, any>>({
    data,
    headerMap,
    rowSelection,
    onRowSelectionChange,
    pageSize = 10,
    renderRowActions,
}: DataTableProps<T>) {
    const dynamicColumns: ColumnDef<T>[] = useMemo(
        () =>
            (Object.keys(headerMap) as (keyof T)[]).map((key) => ({
                accessorKey: key as string,
                header: () => (
                    <div className="flex items-center gap-[8px]">
                        {headerMap[key]}
                        <ArrowUpDown className="h-4 w-4" />
                    </div>
                ),
                cell: (info) => info.getValue<any>()?.toString(),
            })),
        [headerMap]
    );

    const columns: ColumnDef<T>[] = useMemo(() => {
        const cols: ColumnDef<T>[] = [
            {
                id: "select",
                header: ({ table }) => (
                    <Checkbox
                        checked={table.getIsAllPageRowsSelected()}
                        onCheckedChange={(val) => table.toggleAllPageRowsSelected(!!val)}
                        aria-label="Select all rows"
                        className="border-black ml-[8px]"
                    />
                ),
                cell: ({ row }) => (
                    <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(val) => row.toggleSelected(!!val)}
                        aria-label="Select row"
                        className="border-black ml-[8px]"
                    />
                ),
                enableSorting: false,
                enableHiding: false,
                size: 1,
            },
            ...dynamicColumns,
        ];

        if (renderRowActions) {
            cols.push({
                id: "actions",
                header: "Actions",
                cell: ({ row }) => renderRowActions(row.original),
                enableSorting: false,
                enableHiding: false,
                size: 1,
            });
        }

        return cols;
    }, [dynamicColumns, renderRowActions]);

    const table = useReactTable({
        data,
        columns,
        state: { rowSelection },
        onRowSelectionChange,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize } },
    });

    return (
        <div className="space-y-4">
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {!header.isPlaceholder &&
                                            flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows.map((row) => (
                            <TableRow key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext()
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                    Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
                </div>
                <div className="space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
