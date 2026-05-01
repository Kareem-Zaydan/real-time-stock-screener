"use client";

import { useMemo, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useStockStore } from "@/stores/stockStore";

export default function VirtualStockTable() {
    const parentRef = useRef<HTMLDivElement>(null);

    const { stocks, search } = useStockStore();

    const filteredStocks = useMemo(() => {
        return stocks.filter((stock) =>
            stock.symbol.toLowerCase().includes(search.toLowerCase())
        );
    }, [stocks, search]);

    const rowVirtualizer = useVirtualizer({
        count: filteredStocks.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 40,
    });

    return (
        <div
            ref={parentRef}
            className="h-[500px] overflow-auto border border-white/10 rounded-xl"
        >
            <div
                style={{
                    height: `${rowVirtualizer.getTotalSize()}px`,
                    position: "relative",
                }}
            >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const stock = filteredStocks[virtualRow.index];

                    return (
                        <div
                            key={stock.symbol}
                            className="absolute left-0 w-full flex justify-between px-4 py-2 border-b border-white/10"
                            style={{
                                transform: `translateY(${virtualRow.start}px)`,
                            }}
                        >
                            <span>{stock.symbol}</span>
                            <span>${stock.price.toFixed(2)}</span>
                            <span
                                className={
                                    stock.change > 0
                                        ? "text-green-400"
                                        : "text-red-400"
                                }
                            >
                                {stock.change.toFixed(2)}%
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}