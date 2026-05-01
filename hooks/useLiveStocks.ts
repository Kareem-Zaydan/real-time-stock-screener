"use client";

import { useEffect, useState } from "react";
import { fetchStockPrice } from "@/lib/finnhub";

type Stock = {
    symbol: string;
    price: number;
    change: number;
    history: number[];
};

export function useLiveStocks(initialStocks: Omit<Stock, "history">[]) {
    const [stocks, setStocks] = useState<Stock[]>(
        initialStocks.map((stock) => ({
            ...stock,
            history: [stock.price],
        }))
    );

    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const updatePrices = async () => {
            try {
                const updatedStocks = await Promise.all(
                    initialStocks.map(async (stock) => {
                        try {
                            const data = await fetchStockPrice(stock.symbol);

                            return {
                                symbol: stock.symbol,
                                price: data.price ?? stock.price,
                                change: data.change ?? stock.change,
                            };
                        } catch {
                            return stock;
                        }
                    })
                );

                setStocks((prevStocks) =>
                    updatedStocks.map((updatedStock) => {
                        const oldStock = prevStocks.find(
                            (stock) => stock.symbol === updatedStock.symbol
                        );

                        return {
                            ...updatedStock,
                            history: [
                                ...(oldStock?.history ?? []),
                                updatedStock.price,
                            ].slice(-20),
                        };
                    })
                );

                setLastUpdated(new Date());
                setIsLoading(false);
            } catch (error) {
                console.error("Stock update error:", error);
                setIsLoading(false);
            }
        };

        updatePrices();

        const interval = setInterval(updatePrices, 5000);

        return () => clearInterval(interval);
    }, [initialStocks]);

    return { stocks, lastUpdated, isLoading };
}