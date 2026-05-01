import { Stock } from "../types/stock";

function generateStocks(): Stock[] {
    const stocks: Stock[] = [];

    for (let i = 0; i < 5000; i++) {
        stocks.push({
            symbol: "STK" + i,
            price: Math.floor(Math.random() * 1000),
            change: 0,
        });
    }

    return stocks;
}

export const stocksData = generateStocks();