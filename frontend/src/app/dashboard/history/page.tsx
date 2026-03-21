"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";

interface HistoryItem {
    id: number;
    document_id: number | null;
    question: string;
    response: string;
    timestamp: string;
}

export default function HistoryPage() {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/chat/history").then((res) => {
            setHistory(res.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 rounded-full border-4 border-violet-500/30 border-t-violet-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Chat History</h1>
                <p className="text-slate-400 mt-1">Review your past conversations</p>
            </div>

            {history.length === 0 ? (
                <div className="text-center py-16 bg-slate-800/30 rounded-2xl border border-slate-700/50">
                    <svg className="w-12 h-12 text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-slate-500">No conversations yet</p>
                    <p className="text-slate-600 text-sm mt-1">Start a chat to see your history here</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {history.map((item) => (
                        <div
                            key={item.id}
                            className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden hover:border-slate-600/50 transition-all"
                        >
                            <button
                                onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                                className="w-full px-6 py-4 text-left flex items-center justify-between"
                            >
                                <div className="flex-1 min-w-0 mr-4">
                                    <p className="text-sm font-medium text-white truncate">{item.question}</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {new Date(item.timestamp).toLocaleString()}
                                    </p>
                                </div>
                                <svg
                                    className={`w-5 h-5 text-slate-500 flex-shrink-0 transition-transform duration-200 ${expandedId === item.id ? "rotate-180" : ""
                                        }`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {expandedId === item.id && (
                                <div className="px-6 pb-5 border-t border-slate-700/50 pt-4 animate-fade-in">
                                    <div className="mb-3">
                                        <p className="text-xs font-medium text-violet-400 uppercase tracking-wider mb-1">Question</p>
                                        <p className="text-sm text-slate-300">{item.question}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-emerald-400 uppercase tracking-wider mb-1">Answer</p>
                                        <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{item.response}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
