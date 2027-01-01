import React, { useEffect, useRef, useState } from 'react';
import FileUploader from '../../../../components/ui/FileUploader';
import ToolWorkspace from '../common/ToolWorkspace';
import '../common/ToolWorkspace.css';

function encodeWav(audioBuffer, startSec, endSec) {
    const sampleRate = audioBuffer.sampleRate;
    const numChannels = audioBuffer.numberOfChannels;
    const startFrame = Math.max(0, Math.floor(startSec * sampleRate));
    const endFrame = Math.min(audioBuffer.length, Math.floor(endSec * sampleRate));
    const frameCount = Math.max(1, endFrame - startFrame);

    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const dataSize = frameCount * blockAlign;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeStr = (offset, str) => {
        for (let i = 0; i < str.length; i += 1) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < frameCount; i += 1) {
        for (let ch = 0; ch < numChannels; ch += 1) {
            const sample = audioBuffer.getChannelData(ch)[startFrame + i] || 0;
            const clamped = Math.max(-1, Math.min(1, sample));
            view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
            offset += 2;
        }
    }
    return new Blob([buffer], { type: 'audio/wav' });
}

function AudioTrimTool({ tool }) {
    const [files, setFiles] = useState([]);
    const [audioBuffer, setAudioBuffer] = useState(null);
    const [duration, setDuration] = useState(0);
    const [startSec, setStartSec] = useState(0);
    const [endSec, setEndSec] = useState(0);
    const [processing, setProcessing] = useState(false);
    const [trimmedUrl, setTrimmedUrl] = useState('');
    const [trimmedBlob, setTrimmedBlob] = useState(null);
    const [error, setError] = useState('');
    const canvasRef = useRef(null);

    useEffect(() => () => {
        if (trimmedUrl) URL.revokeObjectURL(trimmedUrl);
    }, [trimmedUrl]);

    useEffect(() => {
        if (!audioBuffer || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, width, height);

        const data = audioBuffer.getChannelData(0);
        const step = Math.ceil(data.length / width);
        const amp = height / 2;

        ctx.fillStyle = '#334155';
        for (let x = 0; x < width; x += 1) {
            let min = 1;
            let max = -1;
            for (let j = 0; j < step; j += 1) {
                const datum = data[x * step + j] || 0;
                if (datum < min) min = datum;
                if (datum > max) max = datum;
            }
            ctx.fillRect(x, (1 + min) * amp, 1, Math.max(1, (max - min) * amp));
        }

        if (duration > 0) {
            const xStart = (startSec / duration) * width;
            const xEnd = (endSec / duration) * width;
            ctx.fillStyle = 'rgba(236, 72, 153, 0.25)';
            ctx.fillRect(xStart, 0, Math.max(1, xEnd - xStart), height);
            ctx.fillStyle = '#ec4899';
            ctx.fillRect(xStart, 0, 2, height);
            ctx.fillRect(xEnd - 2, 0, 2, height);
        }
    }, [audioBuffer, duration, startSec, endSec]);

    const handleFiles = async (fileList) => {
        const file = Array.from(fileList)[0];
        if (!file) return;
        setFiles([file]);
        setError('');
        setTrimmedBlob(null);
        if (trimmedUrl) {
            URL.revokeObjectURL(trimmedUrl);
            setTrimmedUrl('');
        }
        try {
            const arrayBuf = await file.arrayBuffer();
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const decoded = await ctx.decodeAudioData(arrayBuf);
            await ctx.close();
            setAudioBuffer(decoded);
            setDuration(decoded.duration);
            setStartSec(0);
            setEndSec(Number(decoded.duration.toFixed(2)));
        } catch (err) {
            setError(err?.message || 'Unable to decode audio file.');
        }
    };

    const handleTrim = () => {
        if (!audioBuffer) return;
        if (endSec <= startSec) {
            setError('End time must be greater than start time.');
            return;
        }
        setProcessing(true);
        setError('');
        try {
            const wavBlob = encodeWav(audioBuffer, startSec, endSec);
            if (trimmedUrl) URL.revokeObjectURL(trimmedUrl);
            setTrimmedBlob(wavBlob);
            setTrimmedUrl(URL.createObjectURL(wavBlob));
        } catch (err) {
            setError(err?.message || 'Failed to trim audio.');
        } finally {
            setProcessing(false);
        }
    };

    const downloadTrimmed = () => {
        if (!trimmedBlob || !files[0]) return;
        const a = document.createElement('a');
        a.href = trimmedUrl;
        a.download = `${files[0].name.replace(/\.[^.]+$/, '')}-trimmed.wav`;
        a.click();
    };

    if (!files.length) {
        return <FileUploader tool={tool} onFilesSelected={handleFiles} multiple={false} accept="audio/*" />;
    }

    return (
        <ToolWorkspace
            tool={tool}
            files={files}
            results={trimmedBlob ? [trimmedBlob] : []}
            onFilesSelected={handleFiles}
            onReset={() => { setFiles([]); setAudioBuffer(null); setTrimmedBlob(null); setError(''); }}
            processing={processing}
            onProcess={handleTrim}
            actionLabel="Trim & Export WAV"
            sidebar={
                <div className="sidebar-inner flex flex-col gap-4">
                    <div>
                        <label htmlFor="trim-start" className="block text-xs text-slate-400 mb-1">Start (sec): {startSec.toFixed(2)}s</label>
                        <input id="trim-start" type="number" min="0" max={duration} step="0.1" value={startSec}
                            onChange={(e) => setStartSec(Math.max(0, Math.min(Number(e.target.value), endSec - 0.1)))}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900/70 border border-white/10 text-slate-100 text-sm" />
                    </div>
                    <div>
                        <label htmlFor="trim-end" className="block text-xs text-slate-400 mb-1">End (sec): {endSec.toFixed(2)}s</label>
                        <input id="trim-end" type="number" min="0.1" max={duration} step="0.1" value={endSec}
                            onChange={(e) => setEndSec(Math.min(duration, Math.max(Number(e.target.value), startSec + 0.1)))}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900/70 border border-white/10 text-slate-100 text-sm" />
                    </div>
                    <div className="text-xs text-slate-400">
                        Clip length: <strong>{Math.max(0, endSec - startSec).toFixed(2)}s</strong> / {duration.toFixed(2)}s
                    </div>
                    {error && <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">{error}</div>}
                    {trimmedBlob && (
                        <button className="btn-primary-gradient py-3 rounded-xl text-xs font-bold uppercase tracking-wider" onClick={downloadTrimmed}>
                            Download WAV Clip
                        </button>
                    )}
                </div>
            }
        >
            <div className="space-y-4">
                <canvas ref={canvasRef} width={800} height={180} className="w-full rounded-2xl border border-white/10" />
                {trimmedUrl && (
                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">Preview Trimmed Clip</div>
                        <audio controls src={trimmedUrl} className="w-full" />
                    </div>
                )}
            </div>
        </ToolWorkspace>
    );
}

export default AudioTrimTool;
