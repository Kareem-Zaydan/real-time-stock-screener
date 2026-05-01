"use client";

import { useEffect, useRef, useState } from "react";
import {
    CandlestickSeries,
    ColorType,
    createChart,
    LineSeries,
    type IChartApi,
} from "lightweight-charts";
import { generateOHLCV } from "@/lib/ohlcvGenerator";
import {
    calculateBollingerBands,
    calculateEMA,
    calculateRSI,
    calculateSMA,
    calculateVolumeProfile,
} from "@/lib/indicators";
import { OHLCV, Stock } from "@/types/stock";

type Props = {
    stock: Stock | undefined;
};

export default function StockCandlestickChart({ stock }: Props) {
    const chartContainerRef = useRef<HTMLDivElement | null>(null);
    const rsiContainerRef = useRef<HTMLDivElement | null>(null);

    const chartRef = useRef<IChartApi | null>(null);
    const rsiChartRef = useRef<IChartApi | null>(null);

    const [candles, setCandles] = useState<OHLCV[]>([]);

    useEffect(() => {
        if (!stock) return;
        setCandles(generateOHLCV(stock.price, 160));
    }, [stock?.symbol]);

    useEffect(() => {
        if (!chartContainerRef.current || !rsiContainerRef.current || !stock) return;
        if (candles.length === 0) return;

        chartContainerRef.current.innerHTML = "";
        rsiContainerRef.current.innerHTML = "";

        const sma20 = calculateSMA(candles, 20);
        const ema12 = calculateEMA(candles, 12);
        const bollinger = calculateBollingerBands(candles, 20);
        const rsi = calculateRSI(candles, 14);

        const chart = createChart(chartContainerRef.current, {
            height: 360,
            layout: {
                background: { type: ColorType.Solid, color: "#0f172a" },
                textColor: "#d1d5db",
            },
            grid: {
                vertLines: { color: "rgba(255,255,255,0.08)" },
                horzLines: { color: "rgba(255,255,255,0.08)" },
            },
            rightPriceScale: {
                borderColor: "rgba(255,255,255,0.15)",
            },
            timeScale: {
                borderColor: "rgba(255,255,255,0.15)",
            },
        });

        const candlestickSeries = chart.addSeries(CandlestickSeries, {
            upColor: "#22c55e",
            downColor: "#ef4444",
            borderVisible: false,
            wickUpColor: "#22c55e",
            wickDownColor: "#ef4444",
        });

        candlestickSeries.setData(candles);

        const smaSeries = chart.addSeries(LineSeries, {
            color: "#60a5fa",
            lineWidth: 2,
            priceLineVisible: false,
        });
        smaSeries.setData(sma20);

        const emaSeries = chart.addSeries(LineSeries, {
            color: "#facc15",
            lineWidth: 2,
            priceLineVisible: false,
        });
        emaSeries.setData(ema12);

        const upperBand = chart.addSeries(LineSeries, {
            color: "#a78bfa",
            lineWidth: 1,
            priceLineVisible: false,
        });
        upperBand.setData(bollinger.upper);

        const lowerBand = chart.addSeries(LineSeries, {
            color: "#a78bfa",
            lineWidth: 1,
            priceLineVisible: false,
        });
        lowerBand.setData(bollinger.lower);

        chart.timeScale().fitContent();

        const rsiChart = createChart(rsiContainerRef.current, {
            height: 150,
            layout: {
                background: { type: ColorType.Solid, color: "#0f172a" },
                textColor: "#d1d5db",
            },
            grid: {
                vertLines: { color: "rgba(255,255,255,0.08)" },
                horzLines: { color: "rgba(255,255,255,0.08)" },
            },
            rightPriceScale: {
                borderColor: "rgba(255,255,255,0.15)",
            },
            timeScale: {
                borderColor: "rgba(255,255,255,0.15)",
            },
        });

        const rsiSeries = rsiChart.addSeries(LineSeries, {
            color: "#fb7185",
            lineWidth: 2,
            priceLineVisible: false,
        });

        rsiSeries.setData(rsi);
        rsiChart.timeScale().fitContent();

        chartRef.current = chart;
        rsiChartRef.current = rsiChart;

        return () => {
            chart.remove();
            rsiChart.remove();
            chartRef.current = null;
            rsiChartRef.current = null;
        };
    }, [candles, stock]);

    if (!stock || candles.length === 0) {
        return (
            <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-6 text-gray-400">
                Loading chart...
            </div>
        );
    }

    const volumeProfile = calculateVolumeProfile(candles, 12);
    const maxVolume = Math.max(...volumeProfile.map((bucket) => bucket.volume));

    return (
        <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold">
                        {stock.symbol} Candlestick Chart
                    </h2>
                    <p className="text-gray-400">{stock.companyName}</p>
                </div>

                <div
                    className={
                        stock.change >= 0
                            ? "text-green-400 font-bold"
                            : "text-red-400 font-bold"
                    }
                >
                    ${stock.price.toFixed(2)} / {stock.change.toFixed(2)}%
                </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-3 text-sm">
                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-blue-400">
                    SMA 20
                </span>
                <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-yellow-300">
                    EMA 12
                </span>
                <span className="rounded-full bg-purple-500/10 px-3 py-1 text-purple-300">
                    Bollinger Bands
                </span>
                <span className="rounded-full bg-rose-500/10 px-3 py-1 text-rose-300">
                    RSI 14
                </span>
                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-300">
                    Volume Profile
                </span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_220px] gap-4">
                <div>
                    <div ref={chartContainerRef} className="w-full" />

                    <div className="mt-4">
                        <p className="mb-2 text-sm font-semibold text-gray-300">RSI 14</p>
                        <div ref={rsiContainerRef} className="w-full" />
                    </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                    <h3 className="mb-3 font-bold text-gray-200">Volume Profile</h3>

                    <div className="space-y-2">
                        {volumeProfile.map((bucket, index) => {
                            const width =
                                maxVolume === 0 ? 0 : (bucket.volume / maxVolume) * 100;

                            return (
                                <div key={index}>
                                    <div className="mb-1 flex justify-between text-xs text-gray-400">
                                        <span>${bucket.low.toFixed(0)}</span>
                                        <span>${bucket.high.toFixed(0)}</span>
                                    </div>

                                    <div className="h-3 rounded-full bg-white/10">
                                        <div
                                            className="h-3 rounded-full bg-emerald-400"
                                            style={{ width: `${width}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}