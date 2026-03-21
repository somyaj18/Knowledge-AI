"use client";

import React, { useState, useEffect, useRef } from "react";
import api from "@/lib/api";
import ChatBubble from "@/components/ChatBubble";

interface DocItem {
    id: number;
    original_name: string;
    status: string;
}

interface Message {
    text: string;
    isUser: boolean;
    timestamp: string;
}

export default function ChatPage() {
    const [documents, setDocuments] = useState<DocItem[]>([]);
    const [selectedDoc, setSelectedDoc] = useState<number | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        api.get("/documents/").then((res) => {
            const readyDocs = res.data.filter((d: DocItem) => d.status === "ready");
            setDocuments(readyDocs);
        });
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || !selectedDoc || isLoading) return;

        const question = input.trim();
        setInput("");
        setMessages((prev) => [
            ...prev,
            { text: question, isUser: true, timestamp: new Date().toISOString() },
        ]);

        setIsLoading(true);
        try {
            const res = await api.post("/chat/ask", {
                document_id: selectedDoc,
                question,
            });
            setMessages((prev) => [
                ...prev,
                { text: res.data.answer, isUser: false, timestamp: new Date().toISOString() },
            ]);
        } catch (err: any) {
            setMessages((prev) => [
                ...prev,
                {
                    text: err.response?.data?.detail || "Failed to get a response. Please try again.",
                    isUser: false,
                    timestamp: new Date().toISOString(),
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-4rem)] flex flex-col animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 flex-shrink-0">
                <div>
                    <h1 className="text-3xl font-bold text-white">Chat</h1>
                    <p className="text-slate-400 mt-1">Ask questions about your documents</p>
                </div>
                <div className="min-w-[240px]">
                    <select
                        value={selectedDoc ?? ""}
                        onChange={(e) => {
                            setSelectedDoc(Number(e.target.value) || null);
                            setMessages([]);
                        }}
                        className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 appearance-none cursor-pointer"
                    >
                        <option value="">Select a document...</option>
                        {documents.map((doc) => (
                            <option key={doc.id} value={doc.id}>
                                {doc.original_name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto rounded-2xl bg-slate-900/50 border border-slate-800/50 p-6 space-y-4 mb-4">
                {!selectedDoc ? (
                    <div className="h-full flex items-center justify-center">
                        <div className="text-center">
                            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border border-violet-500/20 flex items-center justify-center">
                                <svg className="w-10 h-10 text-violet-400/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <p className="text-slate-400 font-medium">Select a document to start chatting</p>
                            <p className="text-slate-600 text-sm mt-1">Your uploaded documents will appear in the dropdown</p>
                        </div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                        <div className="text-center">
                            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 flex items-center justify-center">
                                <svg className="w-10 h-10 text-emerald-400/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                </svg>
                            </div>
                            <p className="text-slate-400 font-medium">Ask anything about your document</p>
                            <p className="text-slate-600 text-sm mt-1">AI will find the answer from the content</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((msg, i) => (
                            <ChatBubble
                                key={i}
                                message={msg.text}
                                isUser={msg.isUser}
                                timestamp={msg.timestamp}
                            />
                        ))}
                        {isLoading && (
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-md">
                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                </div>
                                <div className="px-4 py-3 rounded-2xl rounded-tl-md bg-slate-800/80 border border-slate-700/50">
                                    <div className="flex gap-1.5">
                                        <div className="w-2 h-2 rounded-full bg-slate-500 animate-bounce [animation-delay:0ms]" />
                                        <div className="w-2 h-2 rounded-full bg-slate-500 animate-bounce [animation-delay:150ms]" />
                                        <div className="w-2 h-2 rounded-full bg-slate-500 animate-bounce [animation-delay:300ms]" />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Input area */}
            <div className="flex-shrink-0">
                <div className="flex gap-3">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={selectedDoc ? "Ask a question about the document..." : "Select a document first"}
                        disabled={!selectedDoc}
                        rows={1}
                        className="flex-1 px-5 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!selectedDoc || !input.trim() || isLoading}
                        className="px-6 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-2xl font-medium shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
