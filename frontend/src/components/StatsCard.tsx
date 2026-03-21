"use client";

import React from "react";

interface StatsCardProps {
    title: string;
    value: number | string;
    icon: React.ReactNode;
    gradient: string;
    subtitle?: string;
}

export default function StatsCard({ title, value, icon, gradient, subtitle }: StatsCardProps) {
    return (
        <div className="relative overflow-hidden rounded-2xl bg-slate-800/50 border border-slate-700/50 p-6 backdrop-blur-sm hover:border-slate-600/50 transition-all duration-300 group">
            {/* Glow effect */}
            <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity ${gradient}`} />

            <div className="relative flex items-start justify-between">
                <div>
                    <p className="text-sm text-slate-400 font-medium">{title}</p>
                    <p className="mt-2 text-3xl font-bold text-white tracking-tight">{value}</p>
                    {subtitle && (
                        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
                    )}
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
