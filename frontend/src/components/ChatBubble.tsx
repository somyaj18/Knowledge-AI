"use client";

import React from "react";

interface ChatBubbleProps {
    message: string;
    isUser: boolean;
    timestamp?: string;
}

export default function ChatBubble({ message, isUser, timestamp }: ChatBubbleProps) {
    return (
        <div className={`flex ${isUser ? "justify-end" : "justify-start"} group`}>
            <div className={`max-w-[75%] ${isUser ? "order-2" : "order-1"}`}>
                {/* Avatar */}
                <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
                    <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-md ${isUser
                                ? "bg-gradient-to-br from-violet-500 to-indigo-600"
                                : "bg-gradient-to-br from-emerald-400 to-cyan-500"
                            }`}
                    >
                        {isUser ? (
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        ) : (
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                        )}
                    </div>

                    {/* Message bubble */}
                    <div
                        className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${isUser
                                ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-tr-md shadow-lg shadow-violet-500/10"
                                : "bg-slate-800/80 text-slate-200 border border-slate-700/50 rounded-tl-md backdrop-blur-sm"
                            }`}
                    >
                        {message}
                    </div>
                </div>

                {/* Timestamp */}
                {timestamp && (
                    <p
                        className={`text-[10px] text-slate-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? "text-right mr-11" : "ml-11"
                            }`}
                    >
                        {new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                )}
            </div>
        </div>
    );
}
