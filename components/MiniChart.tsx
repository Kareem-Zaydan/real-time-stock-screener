"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";

type Props = {
    data: number[];
};

export default function MiniChart({ data }: Props) {
    const chartData = data.map((value, index) => ({
        index,
        value,
    }));

    const isUp = data[data.length - 1] >= data[0];

    return (
        <div className="h-[40px] w-[120px]">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={isUp ? "#22c55e" : "#ef4444"}
                        strokeWidth={2}
                        dot={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}