import React, { useState } from 'react';
import FileUploader from '../../../../components/ui/FileUploader';
import ToolWorkspace from '../common/ToolWorkspace';
import * as pdfjsLib from 'pdfjs-dist';
import { jsPDF } from 'jspdf';
import { ScanText, CircleCheck, FileText, Settings, Zap, ChevronUp, ChevronDown, Eye, ImageIcon } from 'lucide-react';
import serverProcessingService from '../../../../services/serverProcessingService';

import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function PdfOcrTool({ tool, onFilesAdded }) {
    const [files, setFiles] = useState([]);
    const [processing, setProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [progressLabel, setProgressLabel] = useState("");
    const [done, setDone] = useState(false);
    const [language, setLanguage] = useState('eng');
    const [mode, setMode] = useState('extract'); // 'extract' or 'ocr'
    const [processError, setProcessError] = useState('');

    const handleFilesSelected = (newFiles) => {
        setFiles(prev => [...prev, ...newFiles]);
        setDone(false);
        if (onFilesAdded) onFilesAdded(newFiles);
    };

    const handleMove = (index, direction) => {
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= files.length) return;
        const newFiles = [...files];
        const [moved] = newFiles.splice(index, 1);
        newFiles.splice(newIndex, 0, moved);
        setFiles(newFiles);
    };

    const handlePreview = (file) => {
        const url = URL.createObjectURL(file);
        window.open(url, '_blank');
    };

    const runExtraction = async (pdfDoc, totalPages, outputPdf, pdfWidth, pdfHeight) => {
        for (let i = 1; i <= totalPages; i++) {
            setProgressLabel(`Extracting page ${i} of ${totalPages}...`);
            const page = await pdfDoc.getPage(i);
            const textContent = await page.getTextContent();
            
            let textStr = textContent.items.map(item => item.str).join(' ');
            if (i > 1) outputPdf.addPage();
            
            outputPdf.setFontSize(11);
            const splitText = outputPdf.splitTextToSize(textStr || "No text available on this page", pdfWidth - 40);
            
            let y = 40;
            for(let line = 0; line < splitText.length; line++) {
                if (y > pdfHeight - 40) {
                    outputPdf.addPage();
                    y = 40;
                }
                outputPdf.text(splitText[line], 20, y);
                y += 14;
            }
            setProgress(15 + Math.round((i / totalPages) * 80));
        }
    };

    const handleProcess = async () => {
        if (files.length === 0) return;
        setProcessing(true);
        setProgress(5);
        setProcessError('');
        setProgressLabel(mode === 'ocr' ? 'Connecting to server OCR...' : 'Preparing text extraction...');
        
        try {
            for (let fIdx = 0; fIdx < files.length; fIdx++) {
                const file = files[fIdx];
                const nextBaseProgress = ((fIdx + 1) / files.length) * 100;
                if (mode === 'ocr') {
                    setProgressLabel(`Sending ${file.name} to server OCR (${fIdx + 1} of ${files.length})...`);
                    const result = await serverProcessingService.ocrPDF(file, { language });
                    const url = URL.createObjectURL(result);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${file.name.replace(/\.[^/.]+$/, '')}_searchable.pdf`;
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                    setProgress(nextBaseProgress);
                    continue;
                }
                
                const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
                if (!isPdf) throw new Error('Fast text extraction supports PDF files. Choose Server OCR for PDFs and images.');
                const outputPdf = new jsPDF('p', 'pt', 'a4');
                const pdfWidth = outputPdf.internal.pageSize.getWidth();
                const pdfHeight = outputPdf.internal.pageSize.getHeight();

                if (isPdf) {
                    const arrayBuffer = await file.arrayBuffer();
                    const pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
                    const totalPages = pdfDoc.numPages;

                    if (mode === 'extract') {
                        await runExtraction(pdfDoc, totalPages, outputPdf, pdfWidth, pdfHeight);
                    }
                }

                outputPdf.save(`${file.name.replace(/\.[^/.]+$/, '')}_processed.pdf`);
                setProgress(nextBaseProgress);
            }
            
            setDone(true);
        } catch (error) {
            console.error('OCR Process Failure:', error);
            setProcessError(error.message || 'OCR processing failed. Check the server and try again.');
        } finally {
            setProcessing(false);
            setProgressLabel("");
        }
    };

    if (files.length === 0) {
        return <FileUploader tool={tool} onFilesSelected={handleFilesSelected} multiple={true} accept=".pdf,application/pdf,image/png,image/jpeg,image/gif,image/webp" />;
    }

    return (
        <ToolWorkspace
            tool={tool}
            files={files}
            onFilesSelected={handleFilesSelected}
            onReset={() => {
                 setFiles([]);
                 setDone(false);
                 setProgress(0);
            }}
            onReorderFiles={setFiles}
            processing={processing}
            progress={progress}
            onProcess={handleProcess}
            actionLabel={files.length > 1 ? (mode === 'ocr' ? `Run Server OCR (${files.length})` : `Extract Text (${files.length})`) : (mode === 'extract' ? 'Extract Text' : 'Run Server OCR')}
            sidebar={
                <div className="sidebar-info">
                    <p className="tool-help mb-4">
                        Fast extraction stays in your browser. Server OCR sends each PDF or image to AnyFileForge and returns a searchable PDF.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                        <button className={`btn w-full ${mode === 'extract' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode('extract')} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Zap size={16} /> Fast Extract (Non-OCR)
                        </button>
                        <button type="button" className={`btn w-full ${mode === 'ocr' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMode('ocr')} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ScanText size={16} /> Server OCR (Scans + Images)
                        </button>
                    </div>
                    
                    {mode === 'ocr' && (
                        <div className="tool-field mt-3">
                            <label><Settings size={14} className="inline mr-1" /> OCR Language</label>
                            <select value={language} onChange={(e) => setLanguage(e.target.value)} disabled={processing}>
                                <option value="eng">English</option>
                                <option value="hin">Hindi</option>
                                <option value="spa">Spanish</option>
                                <option value="fra">French</option>
                                <option value="deu">German</option>
                            </select>
                            <small className="text-muted d-block mt-2">OCR runs on the AnyFileForge server. The first request may take longer while a free server wakes up.</small>
                        </div>
                    )}
                    
                    {progressLabel && <p className="text-primary mt-4" role="status" aria-live="polite" style={{ fontSize: '0.9rem' }}><strong>{progressLabel}</strong></p>}
                    {processError && <p className="text-danger mt-3" role="alert">{processError}</p>}
                </div>
            }
        >
            <div className="files-list-view">
                {done ? (
                    <div className="fade-in text-center py-5">
                        <CircleCheck size={64} className="text-success mb-3 mx-auto" />
                        <h3>Processing Complete</h3>
                        <p className="text-muted">All documents and images have been processed and downloaded!</p>
                    </div>
                ) : (
                    files.map((file, i) => (
                        <div key={i} className="file-item-horizontal">
                            {file.type.includes('image') ? <ImageIcon size={24} className="text-primary" /> : <FileText size={24} className="text-danger" />}
                            <div className="file-item-info">
                                <div className="file-item-name font-mono">{file.name}</div>
                                <div className="file-item-size">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                            </div>
                            <div className="file-item-actions">
                                <button className="btn-icon" onClick={() => handlePreview(file)} title="Preview source">
                                    <Eye size={16} />
                                </button>
                                <div className="reorder-buttons">
                                    <button className="btn-icon" onClick={() => handleMove(i, -1)} disabled={i === 0}><ChevronUp size={14} /></button>
                                    <button className="btn-icon" onClick={() => handleMove(i, 1)} disabled={i === files.length - 1}><ChevronDown size={14} /></button>
                                </div>
                                <button className="btn-icon-danger" onClick={() => setFiles(files.filter((_, idx) => idx !== i))} title="Remove file">×</button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </ToolWorkspace>
    );
}

export default PdfOcrTool;
