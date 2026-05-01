export async function fetchStockPrice(symbol: string) {
    const res = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${process.env.NEXT_PUBLIC_FINNHUB_API_KEY}`
    );

    if (!res.ok) {
        throw new Error("Failed to fetch stock price");
    }

    const data = await res.json();

    return {
        price: data.c,
        change: data.dp,
    };
}