"use client";

import MiniChart from "./MiniChart";
import { motion } from "framer-motion";

type Stock = {
    symbol: string;
    price: number;
    change: number;
    history: number[];
};

type SortKey = "symbol" | "price" | "change";
type SortDirection = "asc" | "desc";

type Props = {
    data: Stock[];
    onSort: (key: SortKey) => void;
    sortKey: SortKey | null;
    sortDirection: SortDirection;
};

export default function StockTable({
    data,
    onSort,
    sortKey,
    sortDirection,
}: Props) {
    const renderSortIndicator = (key: SortKey) => {
        if (!sortKey || sortKey !== key) return null;
        return sortDirection === "asc" ? " ▲" : " ▼";
    };

    return (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5 shadow-xl">
            <table className="w-full">
                <thead className="bg-white/5">
                    <tr>
                        <th
                            className="p-4 text-left cursor-pointer text-sm text-gray-300"
                            onClick={() => onSort("symbol")}
                        >
                            Symbol{renderSortIndicator("symbol")}
                        </th>

                        <th
                            className="p-4 text-left cursor-pointer text-sm text-gray-300"
                            onClick={() => onSort("price")}
                        >
                            Price{renderSortIndicator("price")}
                        </th>

                        <th
                            className="p-4 text-left cursor-pointer text-sm text-gray-300"
                            onClick={() => onSort("change")}
                        >
                            Change %{renderSortIndicator("change")}
                        </th>

                        <th className="p-4 text-left text-sm text-gray-300">Chart</th>
                    </tr>
                </thead>

                <tbody>
                    {data.map((stock) => (
                        <motion.tr
                            key={stock.symbol}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="border-t border-white/10 hover:bg-white/5 transition"
                        >
                            <td className="p-4 font-semibold">{stock.symbol}</td>

                            <td className="p-4 font-medium">
                                ${stock.price.toFixed(2)}
                            </td>

                            <td
                                className={`p-4 font-bold ${stock.change > 0
                                        ? "text-green-400"
                                        : stock.change < 0
                                            ? "text-red-400"
                                            : "text-gray-400"
                                    }`}
                            >
                                {stock.change > 0 ? "+" : ""}
                                {stock.change.toFixed(2)}%
                            </td>

                            <td className="p-4">
                                <div className="hover:scale-110 transition-transform duration-300">
                                    <MiniChart data={stock.history} />
                                </div>
                            </td>
                        </motion.tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}