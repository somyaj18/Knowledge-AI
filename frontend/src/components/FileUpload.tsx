"use client";

import React, { useRef, useState } from "react";

interface FileUploadProps {
    onUpload: (file: File) => Promise<void>;
    isUploading: boolean;
}

export default function FileUpload({ onUpload, isUploading }: FileUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            setSelectedFile(file);
            onUpload(file);
        }
    };

    const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            onUpload(file);
        }
    };

    return (
        <div
            onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-8 transition-all duration-300 text-center ${isDragOver
                    ? "border-violet-400 bg-violet-500/10 scale-[1.02]"
                    : "border-slate-700 bg-slate-800/30 hover:border-violet-500/50 hover:bg-violet-500/5"
                }`}
        >
            <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleSelect}
                className="hidden"
            />

            {isUploading ? (
                <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full border-4 border-violet-500/30 border-t-violet-500 animate-spin" />
                    <p className="text-sm text-violet-300 font-medium">Processing document...</p>
                    <p className="text-xs text-slate-500">This may take a moment</p>
                </div>
            ) : (
                <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center border border-violet-500/20">
                        <svg className="w-7 h-7 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-sm text-slate-200 font-medium">
                            Drop your document here or <span className="text-violet-400">browse</span>
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Supports PDF, DOCX, TXT</p>
                    </div>
                </div>
            )}
        </div>
    );
}
