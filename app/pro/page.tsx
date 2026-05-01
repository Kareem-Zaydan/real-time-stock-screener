"use client";

import { useEffect, useState } from "react";
import ProStockTable from "@/components/ProStockTable";
import StockCandlestickChart from "@/components/StockCandlestickChart";
import { useStockStore } from "@/stores/stockStore";

export default function ProPage() {
    const {
        stocks,
        filters,
        selectedSymbol,
        filterTimeMs,
        initializeStocks,
        setSearch,
        setSector,
        setPriceRange,
        setRsiRange,
        clearFilters,
        startSimulation,
    } = useStockStore();

    const [localSearch, setLocalSearch] = useState(filters.search);

    useEffect(() => {
        initializeStocks();
        startSimulation();
    }, [initializeStocks, startSimulation]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            setSearch(localSearch);
        }, 300);

        return () => clearTimeout(timeout);
    }, [localSearch, setSearch]);

    const selectedStock =
        stocks.find((stock) => stock.symbol === selectedSymbol) ?? stocks[0];

    const handleClearFilters = () => {
        setLocalSearch("");
        clearFilters();
    };

    if (stocks.length === 0) {
        return (
            <main className="min-h-screen bg-[#0f172a] p-6 text-white">
                <p className="text-gray-400">Loading 5,000 stocks...</p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#0f172a] p-6 text-white">
            <a href="/" className="mb-4 inline-block text-blue-400 underline">
                ← Back to Dashboard
            </a>

            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                    <h1 className="text-4xl font-bold">🚀 Pro Stock Screener</h1>

                    <p className="mt-2 text-gray-400">
                        5,000+ records, virtual scrolling, Zustand state, live simulation,
                        advanced filters, candlestick charting, and technical indicators.
                    </p>
                </div>

                <div className="rounded-full border border-green-400/20 bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-400">
                    ● Simulation Active
                </div>
            </div>

            <StockCandlestickChart stock={selectedStock} />

            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl">
                    <p className="text-sm text-gray-400">Total Records</p>
                    <h2 className="mt-2 text-3xl font-bold">
                        {stocks.length.toLocaleString()}
                    </h2>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl">
                    <p className="text-sm text-gray-400">Rendering Mode</p>
                    <h2 className="mt-2 text-2xl font-bold text-blue-400">
                        Virtualized
                    </h2>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl">
                    <p className="text-sm text-gray-400">Charting</p>
                    <h2 className="mt-2 text-2xl font-bold text-green-400">
                        Candlestick + 5 Indicators
                    </h2>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl">
                    <p className="text-sm text-gray-400">Filter Benchmark</p>
                    <h2
                        className={`mt-2 text-2xl font-bold ${filterTimeMs < 200 ? "text-green-400" : "text-red-400"
                            }`}
                    >
                        {filterTimeMs.toFixed(2)}ms
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">Target: under 200ms</p>
                </div>
            </div>

            <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4 shadow-xl">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-semibold text-gray-200">Advanced Filters</h2>

                    <span className="text-xs text-gray-500">
                        Search is debounced by 300ms
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
                    <input
                        className="rounded-xl border border-white/10 bg-white/5 p-3 outline-none placeholder:text-gray-500 focus:border-blue-400"
                        placeholder="Search symbol, company, sector..."
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                    />

                    <select
                        className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-blue-400"
                        value={filters.sector}
                        onChange={(e) => setSector(e.target.value)}
                    >
                        <option value="All">All Sectors</option>
                        <option value="Technology">Technology</option>
                        <option value="Banking">Banking</option>
                        <option value="Healthcare">Healthcare</option>
                        <option value="Energy">Energy</option>
                        <option value="Consumer">Consumer</option>
                        <option value="Industrial">Industrial</option>
                        <option value="Telecom">Telecom</option>
                        <option value="Automotive">Automotive</option>
                    </select>

                    <input
                        type="number"
                        className="rounded-xl border border-white/10 bg-white/5 p-3 outline-none placeholder:text-gray-500 focus:border-blue-400"
                        placeholder="Min Price"
                        value={filters.minPrice ?? ""}
                        onChange={(e) =>
                            setPriceRange(
                                e.target.value ? Number(e.target.value) : null,
                                filters.maxPrice
                            )
                        }
                    />

                    <input
                        type="number"
                        className="rounded-xl border border-white/10 bg-white/5 p-3 outline-none placeholder:text-gray-500 focus:border-blue-400"
                        placeholder="Max Price"
                        value={filters.maxPrice ?? ""}
                        onChange={(e) =>
                            setPriceRange(
                                filters.minPrice,
                                e.target.value ? Number(e.target.value) : null
                            )
                        }
                    />

                    <input
                        type="number"
                        className="rounded-xl border border-white/10 bg-white/5 p-3 outline-none placeholder:text-gray-500 focus:border-blue-400"
                        placeholder="Min RSI"
                        value={filters.minRsi ?? ""}
                        onChange={(e) =>
                            setRsiRange(
                                e.target.value ? Number(e.target.value) : null,
                                filters.maxRsi
                            )
                        }
                    />

                    <button
                        className="rounded-xl border border-white/10 bg-white/10 px-5 font-semibold transition hover:bg-white/20"
                        onClick={handleClearFilters}
                    >
                        Clear Filters
                    </button>
                </div>
            </div>

            <ProStockTable />
        </main>
    );
}