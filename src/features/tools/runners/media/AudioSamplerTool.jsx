import React, { useEffect, useRef, useState } from 'react';
import FileUploader from '../../../../components/ui/FileUploader';
import ToolWorkspace from '../common/ToolWorkspace';
import '../common/ToolWorkspace.css';

function AudioSamplerTool({ tool }) {
    const [files, setFiles] = useState([]);
    const [stats, setStats] = useState(null);
    const [audioBuffer, setAudioBuffer] = useState(null);
    const [error, setError] = useState('');
    const canvasRef = useRef(null);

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
        ctx.fillStyle = '#8b5cf6';
        for (let x = 0; x < width; x += 1) {
            let min = 1;
            let max = -1;
            for (let j = 0; j < step; j += 1) {
                const v = data[x * step + j] || 0;
                if (v < min) min = v;
                if (v > max) max = v;
            }
            ctx.fillRect(x, (1 + min) * amp, 1, Math.max(1, (max - min) * amp));
        }
    }, [audioBuffer]);

    const handleFiles = async (fileList) => {
        const file = Array.from(fileList)[0];
        if (!file) return;
        setFiles([file]);
        setError('');
        setStats(null);

        try {
            const arrayBuf = await file.arrayBuffer();
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const decoded = await ctx.decodeAudioData(arrayBuf);
            await ctx.close();

            const ch0 = decoded.getChannelData(0);
            let peak = 0;
            let sumSq = 0;
            for (let i = 0; i < ch0.length; i += 1) {
                const abs = Math.abs(ch0[i]);
                if (abs > peak) peak = abs;
                sumSq += ch0[i] * ch0[i];
            }
            const rms = Math.sqrt(sumSq / ch0.length);
            const peakDb = peak > 0 ? (20 * Math.log10(peak)).toFixed(2) : '-∞';
            const rmsDb = rms > 0 ? (20 * Math.log10(rms)).toFixed(2) : '-∞';
            const estBitrateKbps = decoded.duration > 0 ? Math.round((file.size * 8) / decoded.duration / 1000) : 0;

            setAudioBuffer(decoded);
            setStats({
                fileName: file.name,
                mimeType: file.type || 'unknown',
                fileSizeBytes: file.size,
                durationSec: Number(decoded.duration.toFixed(3)),
                sampleRateHz: decoded.sampleRate,
                channels: decoded.numberOfChannels,
                totalSamples: decoded.length,
                estimatedBitrateKbps: estBitrateKbps,
                peakDb,
                rmsDb,
            });
        } catch (err) {
            setError(err?.message || 'Unable to inspect audio file.');
        }
    };

    const downloadJson = () => {
        if (!stats) return;
        const blob = new Blob([JSON.stringify(stats, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${stats.fileName.replace(/\.[^.]+$/, '')}-audio-stats.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    if (!files.length) {
        return <FileUploader tool={tool} onFilesSelected={handleFiles} multiple={false} accept="audio/*" />;
    }

    return (
        <ToolWorkspace
            tool={tool}
            files={files}
            results={stats ? [stats] : []}
            onFilesSelected={handleFiles}
            onReset={() => { setFiles([]); setAudioBuffer(null); setStats(null); setError(''); }}
            processing={false}
            onProcess={downloadJson}
            actionLabel="Export Metadata JSON"
            sidebar={
                <div className="sidebar-inner flex flex-col gap-3">
                    <p className="text-xs text-slate-400">
                        Inspects decoded waveform, sample rate, channels, estimated bitrate, peak dB, and RMS level offline.
                    </p>
                    {error && <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">{error}</div>}
                </div>
            }
        >
            <div className="space-y-4">
                <canvas ref={canvasRef} width={800} height={160} className="w-full rounded-2xl border border-white/10" />
                {stats && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-200">
                        <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10">Duration: <strong>{stats.durationSec}s</strong></div>
                        <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10">Sample Rate: <strong>{stats.sampleRateHz} Hz</strong></div>
                        <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10">Channels: <strong>{stats.channels}</strong></div>
                        <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10">Est. Bitrate: <strong>{stats.estimatedBitrateKbps} kbps</strong></div>
                        <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10">Peak Level: <strong>{stats.peakDb} dBFS</strong></div>
                        <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10">RMS Level: <strong>{stats.rmsDb} dBFS</strong></div>
                    </div>
                )}
            </div>
        </ToolWorkspace>
    );
}

export default AudioSamplerTool;
