import { OHLCV } from "@/types/stock";

export type IndicatorPoint = {
    time: string;
    value: number;
};

export function calculateSMA(candles: OHLCV[], period: number): IndicatorPoint[] {
    const result: IndicatorPoint[] = [];

    for (let i = period - 1; i < candles.length; i++) {
        const slice = candles.slice(i - period + 1, i + 1);
        const sum = slice.reduce((total, candle) => total + candle.close, 0);

        result.push({
            time: candles[i].time,
            value: Number((sum / period).toFixed(2)),
        });
    }

    return result;
}

export function calculateEMA(candles: OHLCV[], period: number): IndicatorPoint[] {
    const result: IndicatorPoint[] = [];
    const multiplier = 2 / (period + 1);

    let ema = candles[0]?.close ?? 0;

    for (let i = 0; i < candles.length; i++) {
        ema = candles[i].close * multiplier + ema * (1 - multiplier);

        if (i >= period - 1) {
            result.push({
                time: candles[i].time,
                value: Number(ema.toFixed(2)),
            });
        }
    }

    return result;
}

export function calculateBollingerBands(candles: OHLCV[], period: number = 20) {
    const upper: IndicatorPoint[] = [];
    const middle: IndicatorPoint[] = [];
    const lower: IndicatorPoint[] = [];

    for (let i = period - 1; i < candles.length; i++) {
        const slice = candles.slice(i - period + 1, i + 1);
        const closes = slice.map((candle) => candle.close);

        const mean =
            closes.reduce((total, close) => total + close, 0) / period;

        const variance =
            closes.reduce((total, close) => total + Math.pow(close - mean, 2), 0) /
            period;

        const stdDev = Math.sqrt(variance);

        middle.push({
            time: candles[i].time,
            value: Number(mean.toFixed(2)),
        });

        upper.push({
            time: candles[i].time,
            value: Number((mean + 2 * stdDev).toFixed(2)),
        });

        lower.push({
            time: candles[i].time,
            value: Number((mean - 2 * stdDev).toFixed(2)),
        });
    }

    return { upper, middle, lower };
}

export function calculateRSI(candles: OHLCV[], period: number = 14): IndicatorPoint[] {
    const result: IndicatorPoint[] = [];

    for (let i = period; i < candles.length; i++) {
        let gains = 0;
        let losses = 0;

        for (let j = i - period + 1; j <= i; j++) {
            const difference = candles[j].close - candles[j - 1].close;

            if (difference >= 0) {
                gains += difference;
            } else {
                losses += Math.abs(difference);
            }
        }

        const averageGain = gains / period;
        const averageLoss = losses / period;

        const rs = averageLoss === 0 ? 100 : averageGain / averageLoss;
        const rsi = 100 - 100 / (1 + rs);

        result.push({
            time: candles[i].time,
            value: Number(rsi.toFixed(2)),
        });
    }

    return result;
}

export function calculateVolumeProfile(candles: OHLCV[], buckets: number = 12) {
    const minPrice = Math.min(...candles.map((candle) => candle.low));
    const maxPrice = Math.max(...candles.map((candle) => candle.high));

    const bucketSize = (maxPrice - minPrice) / buckets;

    const profile = Array.from({ length: buckets }, (_, index) => {
        const low = minPrice + index * bucketSize;
        const high = low + bucketSize;

        return {
            low,
            high,
            volume: 0,
        };
    });

    for (const candle of candles) {
        const averagePrice = (candle.high + candle.low + candle.close) / 3;
        const index = Math.min(
            buckets - 1,
            Math.floor((averagePrice - minPrice) / bucketSize)
        );

        profile[index].volume += candle.volume;
    }

    return profile;
}