"use client"

import { useTable, type ColumnDef, type RowData, type ColumnFiltersState, type SortingState, } from "@tanstack/react-table"
// import { Button } from "@/components/ui/button"
import * as React from "react"
import { FadeIn } from "@/components/motion/motion-primitives"

// import { Input } from "@/components/ui/input"

import {
    Table,
    TableBody,
    TableCell,
    TableRow,
} from "@/components/ui/table"

import { features, type DataTableFeatures } from "./data-table-features"

interface DataTableProps<TData extends RowData> {
    columns: ColumnDef<DataTableFeatures, TData>[]
    data: TData[]
    onRowClick?: (row: TData) => void;
}

export function DataTable<TData extends RowData>({
    columns,
    data,
    onRowClick,
}: DataTableProps<TData>) {

    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
        []
    )

    const table = useTable({
        features,
        data,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        state: {
            sorting,
            columnFilters,
        },
    })

    return (
        <FadeIn>
            {/* overflow-x-auto: wide rows scroll inside the card instead of breaking the page on mobile */}
            <div className="surface overflow-hidden">
            <div className="overflow-x-auto">
                <Table>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    onClick={() => onRowClick?.(row.original)}
                                    key={row.id}
                                    data-state={row.getIsSelected() && "selected"}
                                    className="cursor-pointer transition-colors hover:bg-muted/60"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="text-sm px-4 py-3.5">
                                            <table.FlexRender cell={cell} />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-19 text-center text-muted-foreground">
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            </div>
        </FadeIn>


    )
}