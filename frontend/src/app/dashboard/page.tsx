"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import FileUpload from "@/components/FileUpload";
import StatsCard from "@/components/StatsCard";

interface DocItem {
    id: number;
    original_name: string;
    file_type: string;
    file_size: number;
    status: string;
    upload_date: string;
}

interface Analytics {
    total_documents: number;
    total_queries: number;
    recent_queries: number;
}

export default function DashboardPage() {
    const [documents, setDocuments] = useState<DocItem[]>([]);
    const [analytics, setAnalytics] = useState<Analytics>({ total_documents: 0, total_queries: 0, recent_queries: 0 });
    const [isUploading, setIsUploading] = useState(false);

    const fetchData = async () => {
        try {
            const [docsRes, analyticsRes] = await Promise.all([
                api.get("/documents/"),
                api.get("/chat/analytics"),
            ]);
            setDocuments(docsRes.data);
            setAnalytics(analyticsRes.data);
        } catch (err) {
            console.error("Failed to fetch data", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleUpload = async (file: File) => {
        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            await api.post("/documents/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            await fetchData();
        } catch (err: any) {
            alert(err.response?.data?.detail || "Upload failed");
        } finally {
            setIsUploading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Delete this document?")) return;
        try {
            await api.delete(`/documents/${id}`);
            await fetchData();
        } catch (err) {
            alert("Delete failed");
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const statusColors: Record<string, string> = {
        ready: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
        processing: "text-amber-400 bg-amber-500/10 border-amber-500/30",
        failed: "text-red-400 bg-red-500/10 border-red-500/30",
    };

    return (
        <div className="max-w-6xl mx-auto animate-fade-in">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                <p className="text-slate-400 mt-1">Manage your documents and track usage</p>
            </div>

            {/* Analytics cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                <StatsCard
                    title="Total Documents"
                    value={analytics.total_documents}
                    gradient="from-violet-500 to-indigo-600"
                    icon={
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    }
                />
                <StatsCard
                    title="Total Queries"
                    value={analytics.total_queries}
                    gradient="from-emerald-400 to-cyan-500"
                    icon={
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    }
                />
                <StatsCard
                    title="Queries This Week"
                    value={analytics.recent_queries}
                    subtitle="Last 7 days"
                    gradient="from-amber-400 to-orange-500"
                    icon={
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                    }
                />
            </div>

            {/* Upload section */}
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-white mb-4">Upload Document</h2>
                <FileUpload onUpload={handleUpload} isUploading={isUploading} />
            </div>

            {/* Document list */}
            <div>
                <h2 className="text-lg font-semibold text-white mb-4">Your Documents</h2>
                {documents.length === 0 ? (
                    <div className="text-center py-12 bg-slate-800/30 rounded-2xl border border-slate-700/50">
                        <svg className="w-12 h-12 text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        <p className="text-slate-500">No documents uploaded yet</p>
                        <p className="text-slate-600 text-sm mt-1">Upload your first document to get started</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {documents.map((doc) => (
                            <div
                                key={doc.id}
                                className="flex items-center justify-between bg-slate-800/50 border border-slate-700/50 rounded-2xl px-6 py-4 hover:border-slate-600/50 transition-all group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/20 flex items-center justify-center">
                                        <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">{doc.original_name}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            {doc.file_type.toUpperCase()} · {formatSize(doc.file_size)} · {new Date(doc.upload_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`text-xs px-3 py-1 rounded-full border font-medium ${statusColors[doc.status] || statusColors.processing}`}>
                                        {doc.status}
                                    </span>
                                    <button
                                        onClick={() => handleDelete(doc.id)}
                                        className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
