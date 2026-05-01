import { create } from "zustand";
import { generateMockStocks } from "@/lib/mockStocks";
import { Stock } from "@/types/stock";

type Filters = {
    search: string;
    sector: string;
    minPrice: number | null;
    maxPrice: number | null;
    minRsi: number | null;
    maxRsi: number | null;
};

type StockStore = {
    stocks: Stock[];
    filters: Filters;
    selectedSymbol: string | null;
    filterTimeMs: number;

    initializeStocks: () => void;
    startSimulation: () => void;
    setSelectedSymbol: (symbol: string) => void;
    setFilterTimeMs: (time: number) => void;

    setSearch: (value: string) => void;
    setSector: (value: string) => void;
    setPriceRange: (min: number | null, max: number | null) => void;
    setRsiRange: (min: number | null, max: number | null) => void;
    clearFilters: () => void;
};

const defaultFilters: Filters = {
    search: "",
    sector: "All",
    minPrice: null,
    maxPrice: null,
    minRsi: null,
    maxRsi: null,
};

let simulationStarted = false;

export const useStockStore = create<StockStore>((set, get) => ({
    stocks: [],
    filters: defaultFilters,
    selectedSymbol: null,
    filterTimeMs: 0,

    initializeStocks: () => {
        if (get().stocks.length > 0) return;
        set({ stocks: generateMockStocks() });
    },

    startSimulation: () => {
        if (simulationStarted) return;
        simulationStarted = true;

        setInterval(() => {
            set((state) => ({
                stocks: state.stocks.map((stock) => {
                    const changeAmount = (Math.random() - 0.5) * 2;
                    const newPrice = Math.max(1, stock.price + changeAmount);
                    const newChange = ((newPrice - stock.price) / stock.price) * 100;

                    return {
                        ...stock,
                        price: Number(newPrice.toFixed(2)),
                        change: Number(newChange.toFixed(2)),
                        history: [...stock.history.slice(-19), newPrice],
                    };
                }),
            }));
        }, 1000);
    },

    setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),

    setFilterTimeMs: (time) => set({ filterTimeMs: time }),

    setSearch: (value) =>
        set((state) => ({
            filters: { ...state.filters, search: value },
        })),

    setSector: (value) =>
        set((state) => ({
            filters: { ...state.filters, sector: value },
        })),

    setPriceRange: (min, max) =>
        set((state) => ({
            filters: { ...state.filters, minPrice: min, maxPrice: max },
        })),

    setRsiRange: (min, max) =>
        set((state) => ({
            filters: { ...state.filters, minRsi: min, maxRsi: max },
        })),

    clearFilters: () => set({ filters: defaultFilters }),
}));