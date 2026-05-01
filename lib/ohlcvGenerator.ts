import { OHLCV } from "@/types/stock";

function round2(value: number) {
    return Math.round(value * 100) / 100;
}

export function generateOHLCV(startPrice: number, days: number = 120): OHLCV[] {
    const candles: OHLCV[] = [];
    let currentPrice = startPrice;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);

        if (date.getDay() === 0 || date.getDay() === 6) {
            continue;
        }

        const open = currentPrice;
        const movement = (Math.random() - 0.5) * 8;
        const close = Math.max(1, open + movement);

        const high = Math.max(open, close) + Math.random() * 4;
        const low = Math.max(1, Math.min(open, close) - Math.random() * 4);

        candles.push({
            time: date.toISOString().split("T")[0],
            open: round2(open),
            high: round2(high),
            low: round2(low),
            close: round2(close),
            volume: Math.floor(Math.random() * 5_000_000),
        });

        currentPrice = close;
    }

    return candles;
}