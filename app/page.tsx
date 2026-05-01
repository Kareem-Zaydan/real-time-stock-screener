"use client";

<a
  href="/pro"
  className="text-blue-400 underline mb-4 inline-block"
>
  Go to Pro Screener →
</a>



import { useMemo, useState } from "react";
import StockTable from "@/components/StockTable";
import { useLiveStocks } from "@/hooks/useLiveStocks";

const initialData = [
  { symbol: "AAPL", price: 180, change: 0 },
  { symbol: "TSLA", price: 250, change: 0 },
  { symbol: "MSFT", price: 320, change: 0 },
  { symbol: "AMZN", price: 135, change: 0 },
  { symbol: "NVDA", price: 480, change: 0 },
  { symbol: "META", price: 470, change: 0 },
  { symbol: "GOOGL", price: 140, change: 0 },
  { symbol: "NFLX", price: 610, change: 0 },
];

type SortKey = "symbol" | "price" | "change";
type SortDirection = "asc" | "desc";

export default function Page() {
  const { stocks, lastUpdated, isLoading } = useLiveStocks(initialData);

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("symbol");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const filteredStocks = useMemo(() => {
    return stocks.filter((stock) =>
      stock.symbol.toLowerCase().includes(search.toLowerCase())
    );
  }, [stocks, search]);

  const sortedStocks = useMemo(() => {
    const sorted = [...filteredStocks].sort((a, b) => {
      if (sortKey === "symbol") {
        return a.symbol.localeCompare(b.symbol);
      }

      return a[sortKey] - b[sortKey];
    });

    return sortDirection === "asc" ? sorted : sorted.reverse();
  }, [filteredStocks, sortKey, sortDirection]);

  const totalStocks = stocks.length;

  const topGainer = useMemo(() => {
    return [...stocks].sort((a, b) => b.change - a.change)[0];
  }, [stocks]);

  const topLoser = useMemo(() => {
    return [...stocks].sort((a, b) => a.change - b.change)[0];
  }, [stocks]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  return (
    <main className="min-h-screen bg-[#0f172a] text-white p-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">📈 Trading Dashboard</h1>
          <p className="text-gray-400 mt-2">
            Real stock data powered by Finnhub
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-green-500/10 px-4 py-2 text-green-400 text-sm font-semibold">
          <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
          Live
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl">
          <p className="text-gray-400 text-sm">Total Stocks</p>
          <h2 className="text-3xl font-bold mt-2">{totalStocks}</h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl">
          <p className="text-gray-400 text-sm">Top Gainer</p>
          <h2 className="text-2xl font-bold text-green-400 mt-2">
            {topGainer?.symbol}{" "}
            {topGainer && `(+${topGainer.change.toFixed(2)}%)`}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl">
          <p className="text-gray-400 text-sm">Top Loser</p>
          <h2 className="text-2xl font-bold text-red-400 mt-2">
            {topLoser?.symbol}{" "}
            {topLoser && `(${topLoser.change.toFixed(2)}%)`}
          </h2>
        </div>
      </div>

      <div className="mb-5 flex gap-3">
        <input
          className="w-full rounded-xl border border-white/10 bg-white/5 p-3 outline-none placeholder:text-gray-500 focus:border-blue-400"
          placeholder="Search stock..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          className="rounded-xl border border-white/10 bg-white/10 px-5 font-semibold hover:bg-white/20 transition"
          onClick={() => setSearch("")}
        >
          Clear
        </button>
      </div>

      <div className="mb-3 flex items-center justify-between text-sm text-gray-400">
        <p>
          {isLoading
            ? "Loading real stock data..."
            : "Showing real stock data"}
        </p>

        <p>
          Last updated:{" "}
          {lastUpdated ? lastUpdated.toLocaleTimeString() : "Waiting..."}
        </p>
      </div>

      <StockTable
        data={sortedStocks}
        onSort={handleSort}
        sortKey={sortKey}
        sortDirection={sortDirection}
      />
    </main>
  );
}