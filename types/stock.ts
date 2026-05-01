export type Stock = {
    symbol: string;
    companyName: string;
    sector: string;
    price: number;
    change: number;
    marketCap: number;
    volume: number;
    peRatio: number;
    rsi: number;
    history: number[];
};

export type OHLCV = {
    time: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
};