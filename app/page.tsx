'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { compressFile, decompressFile } from '@/utils/compression';

export default function Home() {
    const [compressedSize, setCompressedSize] = useState<number | null>(null);
    const [originalSize, setOriginalSize] = useState<number | null>(null);
    const [isCompressing, setIsCompressing] = useState(false);
    const [isDecompressing, setIsDecompressing] = useState(false);
    const [huffmanTree, setHuffmanTree] = useState<any>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) await processFile(file);
    }, []);

    const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
    const [compressedFileName, setCompressedFileName] = useState<string | null>(null);
    const [decompressedUrl, setDecompressedUrl] = useState<string | null>(null);
    const [decompressedFileName, setDecompressedFileName] = useState<string | null>(null);

    // cleanup object URLs when component unmounts or when urls change
    useEffect(() => {
        return () => {
            if (compressedUrl) try { URL.revokeObjectURL(compressedUrl); } catch (e) { }
            if (decompressedUrl) try { URL.revokeObjectURL(decompressedUrl); } catch (e) { }
        };
    }, [compressedUrl, decompressedUrl]);

    const processFile = async (file: File) => {
        if (!file) return;

        // revoke previous compressed URL if present
        if (compressedUrl) {
            try { URL.revokeObjectURL(compressedUrl); } catch (e) { }
            setCompressedUrl(null);
            setCompressedFileName(null);
        }
        if (decompressedUrl) {
            try { URL.revokeObjectURL(decompressedUrl); } catch (e) { }
            setDecompressedUrl(null);
            setDecompressedFileName(null);
        }

        setIsCompressing(true);
        try {
            setOriginalSize(file.size);
            const { compressed, tree } = await compressFile(file);
            setCompressedSize(compressed.size);
            setHuffmanTree(tree);
            const url = URL.createObjectURL(compressed);
            setCompressedUrl(url);
            setCompressedFileName(`${file.name}.compressed`);
        } catch (error) {
            console.error('Compression failed:', error);
        }
        setIsCompressing(false);
    };

    const handleFileDecompress = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !huffmanTree) return;

        // revoke previous decompressed URL if present
        if (decompressedUrl) {
            try { URL.revokeObjectURL(decompressedUrl); } catch (e) { }
            setDecompressedUrl(null);
            setDecompressedFileName(null);
        }

        setIsDecompressing(true);
        try {
            const decompressed = await decompressFile(file, huffmanTree);
            const url = URL.createObjectURL(decompressed);
            setDecompressedUrl(url);
            setDecompressedFileName(file.name.replace('.compressed', ''));
        } catch (error) {
            console.error('Decompression failed:', error);
        }
        setIsDecompressing(false);
    };

    const compressionRatio = compressedSize && originalSize
        ? ((originalSize - compressedSize) / originalSize * 100).toFixed(2)
        : null;

    return (
        <main className="min-h-screen bg-black/80 relative overflow-hidden">
            <div className="max-w-5xl mx-auto px-6 py-16">
                <header className="text-center mb-12">
                    <div className="mx-auto w-16 h-16 rounded-lg glass-morphism mb-6"></div>
                    <h1 className="text-6xl font-extrabold gradient-text leading-tight">Huffman Compressor</h1>
                    <p className="mt-4 text-gray-300 max-w-2xl mx-auto">Advanced file compression using Huffman encoding algorithm. Compress your files and reduce their size while maintaining perfect data integrity.</p>
                </header>

                <section className="glass-morphism rounded-3xl p-12 relative">
                    <div className="grid grid-cols-1 gap-8">
                        <div
                            className={`drop-zone flex flex-col items-center justify-center p-20 rounded-2xl text-center transition-all ${isDragging ? 'border-purple-500 bg-purple-500/8' : ''}`}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
                                className="hidden"
                                ref={fileInputRef}
                                accept="*/*"
                                title="Upload file"
                                aria-label="Upload file"
                            />

                            <div className="upload-icon w-28 h-28 rounded-xl glass-morphism mb-6 flex items-center justify-center">
                                <svg width="42" height="42" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 3v12" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M8 7l4-4 4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M20 21H4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>

                            <h3 className="text-2xl font-semibold text-white">Drop your file here</h3>
                            <p className="text-sm text-gray-400 mt-2">or click to browse from your device</p>

                            <div className="mt-6 flex items-center gap-3 justify-center flex-wrap">
                                {['TXT', 'JSON', 'CSV', 'LOG', 'HUFF'].map((t) => (
                                    <span key={t} className="chip">{t}</span>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-4">
                            {compressedUrl && compressedFileName && (
                                <a href={compressedUrl} download={compressedFileName} className="glass-button w-64 text-center">
                                    Download Compressed File
                                </a>
                            )}

                            {huffmanTree && !isCompressing && (
                                <button
                                    className="glass-button w-64"
                                    onClick={() => {
                                        const input = document.createElement('input');
                                        input.type = 'file';
                                        input.accept = '.compressed';
                                        input.onchange = (e) => handleFileDecompress(e as any);
                                        input.click();
                                    }}
                                    disabled={isDecompressing}
                                >
                                    {isDecompressing ? 'Decompressing...' : 'Select File to Decompress'}
                                </button>
                            )}

                            {decompressedUrl && decompressedFileName && (
                                <a href={decompressedUrl} download={decompressedFileName} className="glass-button w-64 text-center">
                                    Download Decompressed File
                                </a>
                            )}

                            {/* readiness hints */}
                            <div className="text-center mt-2">
                                {compressedFileName && <p className="text-sm text-gray-400">Ready to download: {compressedFileName}</p>}
                                {decompressedFileName && <p className="text-sm text-gray-400">Ready to download: {decompressedFileName}</p>}
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}