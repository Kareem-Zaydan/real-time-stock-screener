"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useStockStore } from "@/stores/stockStore";
import { Stock } from "@/types/stock";

function formatMarketCap(value: number) {
    if (value >= 1_000_000_000) {
        return `$${(value / 1_000_000_000).toFixed(2)}B`;
    }

    return `$${(value / 1_000_000).toFixed(2)}M`;
}

function formatVolume(value: number) {
    if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(2)}M`;
    }

    return `${(value / 1_000).toFixed(2)}K`;
}

export default function ProStockTable() {
    const parentRef = useRef<HTMLDivElement>(null);

    const {
        stocks,
        filters,
        selectedSymbol,
        setSelectedSymbol,
        setFilterTimeMs,
    } = useStockStore();

    const [sorting, setSorting] = useState<SortingState>([]);

    const filterResult = useMemo(() => {
        const start = performance.now();

        const result = stocks.filter((stock) => {
            const search = filters.search.toLowerCase();

            const matchesSearch =
                stock.symbol.toLowerCase().includes(search) ||
                stock.companyName.toLowerCase().includes(search) ||
                stock.sector.toLowerCase().includes(search);

            const matchesSector =
                filters.sector === "All" || stock.sector === filters.sector;

            const matchesPrice =
                (filters.minPrice === null || stock.price >= filters.minPrice) &&
                (filters.maxPrice === null || stock.price <= filters.maxPrice);

            const matchesRsi =
                (filters.minRsi === null || stock.rsi >= filters.minRsi) &&
                (filters.maxRsi === null || stock.rsi <= filters.maxRsi);

            return matchesSearch && matchesSector && matchesPrice && matchesRsi;
        });

        const end = performance.now();

        return {
            stocks: result,
            time: Number((end - start).toFixed(2)),
        };
    }, [stocks, filters]);

    useEffect(() => {
        setFilterTimeMs(filterResult.time);
    }, [filterResult.time, setFilterTimeMs]);

    const filteredStocks = filterResult.stocks;

    const columns = useMemo<ColumnDef<Stock>[]>(
        () => [
            {
                accessorKey: "symbol",
                header: "Symbol",
                cell: (info) => (
                    <span className="font-bold text-blue-400">
                        {info.getValue() as string}
                    </span>
                ),
            },
            {
                accessorKey: "companyName",
                header: "Company",
            },
            {
                accessorKey: "sector",
                header: "Sector",
            },
            {
                accessorKey: "price",
                header: "Price",
                cell: (info) => {
                    const value = info.getValue() as number;
                    return <span>${value.toFixed(2)}</span>;
                },
            },
            {
                accessorKey: "change",
                header: "Change %",
                cell: (info) => {
                    const value = info.getValue() as number;

                    return (
                        <span
                            className={
                                value > 0
                                    ? "text-green-400 font-bold"
                                    : value < 0
                                        ? "text-red-400 font-bold"
                                        : "text-gray-400"
                            }
                        >
                            {value > 0 ? "+" : ""}
                            {value.toFixed(2)}%
                        </span>
                    );
                },
            },
            {
                accessorKey: "marketCap",
                header: "Market Cap",
                cell: (info) => formatMarketCap(info.getValue() as number),
            },
            {
                accessorKey: "volume",
                header: "Volume",
                cell: (info) => formatVolume(info.getValue() as number),
            },
            {
                accessorKey: "peRatio",
                header: "P/E",
                cell: (info) => {
                    const value = info.getValue() as number;
                    return value.toFixed(2);
                },
            },
            {
                accessorKey: "rsi",
                header: "RSI",
                cell: (info) => {
                    const value = info.getValue() as number;

                    return (
                        <span
                            className={
                                value > 70
                                    ? "text-red-400 font-bold"
                                    : value < 30
                                        ? "text-green-400 font-bold"
                                        : "text-gray-300"
                            }
                        >
                            {value.toFixed(2)}
                        </span>
                    );
                },
            },
        ],
        []
    );

    const table = useReactTable({
        data: filteredStocks,
        columns,
        state: {
            sorting,
        },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });

    const rows = table.getRowModel().rows;

    const rowVirtualizer = useVirtualizer({
        count: rows.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 52,
        overscan: 12,
    });

    return (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-2xl">
            <div className="min-w-[1100px]">
                <div className="grid grid-cols-9 bg-white/10 text-sm font-semibold text-gray-300">
                    {table.getHeaderGroups().map((headerGroup) =>
                        headerGroup.headers.map((header) => (
                            <button
                                key={header.id}
                                className="p-4 text-left transition hover:bg-white/10"
                                onClick={header.column.getToggleSortingHandler()}
                            >
                                {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                )}

                                {{
                                    asc: " ▲",
                                    desc: " ▼",
                                }[header.column.getIsSorted() as string] ?? ""}
                            </button>
                        ))
                    )}
                </div>

                <div ref={parentRef} className="h-[560px] overflow-auto">
                    <div
                        style={{
                            height: `${rowVirtualizer.getTotalSize()}px`,
                            position: "relative",
                        }}
                    >
                        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                            const row = rows[virtualRow.index];
                            const stock = row.original;
                            const isSelected = selectedSymbol === stock.symbol;

                            return (
                                <div
                                    key={row.id}
                                    onClick={() => setSelectedSymbol(stock.symbol)}
                                    className={`absolute left-0 top-0 grid w-full cursor-pointer grid-cols-9 border-b border-white/10 transition ${isSelected
                                            ? "bg-blue-500/20 shadow-[inset_3px_0_0_#60a5fa]"
                                            : "hover:bg-white/5"
                                        }`}
                                    style={{
                                        height: `${virtualRow.size}px`,
                                        transform: `translateY(${virtualRow.start}px)`,
                                    }}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <div key={cell.id} className="truncate p-4">
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-sm text-gray-400">
                <p>
                    Showing {filteredStocks.length.toLocaleString()} of{" "}
                    {stocks.length.toLocaleString()} stocks
                </p>

                <p>
                    Filter time:{" "}
                    <span
                        className={
                            filterResult.time < 200 ? "text-green-400" : "text-red-400"
                        }
                    >
                        {filterResult.time.toFixed(2)}ms
                    </span>
                </p>
            </div>
        </div>
    );
}