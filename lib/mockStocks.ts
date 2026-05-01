import { Stock } from "@/types/stock";

const sectors = [
    "Technology",
    "Banking",
    "Healthcare",
    "Energy",
    "Consumer",
    "Industrial",
    "Telecom",
    "Automotive",
];

export function generateMockStocks(count: number = 5000): Stock[] {
    const stocks: Stock[] = [];

    for (let i = 0; i < count; i++) {
        const price = Math.random() * 1000;
        const change = (Math.random() - 0.5) * 10;

        stocks.push({
            symbol: `STK${i}`,
            companyName: `Stock Company ${i}`,
            sector: sectors[i % sectors.length],
            price,
            change,
            marketCap: Math.floor(Math.random() * 500_000_000_000),
            volume: Math.floor(Math.random() * 100_000_000),
            peRatio: Math.random() * 80,
            rsi: Math.random() * 100,
            history: [price],
        });
    }

    return stocks;
}