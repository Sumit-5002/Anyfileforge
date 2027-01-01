import React, { useState } from 'react';
import JSZip from 'jszip';
import { jsPDF } from 'jspdf';
import GenericFileTool from '../common/GenericFileTool';

function resolveZipPath(baseDir, href) {
    const cleanHref = href.split('#')[0];
    if (!baseDir) return cleanHref;
    const parts = `${baseDir}/${cleanHref}`.split('/');
    const resolved = [];
    for (const part of parts) {
        if (!part || part === '.') continue;
        if (part === '..') resolved.pop();
        else resolved.push(part);
    }
    return resolved.join('/');
}

async function convertEpubToPdf(file, fontSize = 11) {
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const parser = new DOMParser();

    const containerEntry = zip.file('META-INF/container.xml');
    if (!containerEntry) {
        throw new Error('Invalid EPUB: missing META-INF/container.xml.');
    }

    const containerXml = await containerEntry.async('text');
    const containerDoc = parser.parseFromString(containerXml, 'application/xml');
    const opfPath = containerDoc.querySelector('rootfile')?.getAttribute('full-path');
    if (!opfPath || !zip.file(opfPath)) {
        throw new Error('Invalid EPUB: OPF package file not found.');
    }

    const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/')) : '';
    const opfXml = await zip.file(opfPath).async('text');
    const opfDoc = parser.parseFromString(opfXml, 'application/xml');

    const title = opfDoc.querySelector('title')?.textContent?.trim() || file.name.replace(/\.epub$/i, '');
    const author = opfDoc.querySelector('creator')?.textContent?.trim() || '';

    const manifest = new Map();
    opfDoc.querySelectorAll('manifest > item').forEach((item) => {
        const id = item.getAttribute('id');
        const href = item.getAttribute('href');
        if (id && href) manifest.set(id, resolveZipPath(opfDir, href));
    });

    const spinePaths = Array.from(opfDoc.querySelectorAll('spine > itemref'))
        .map((ref) => manifest.get(ref.getAttribute('idref')))
        .filter(Boolean);

    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 48;
    const maxWidth = pageWidth - margin * 2;
    const lineHeight = fontSize * 1.45;

    let y = margin + 40;
    doc.setFontSize(22);
    doc.text(doc.splitTextToSize(title, maxWidth), margin, y);
    y += 40;
    if (author) {
        doc.setFontSize(13);
        doc.setTextColor(100);
        doc.text(doc.splitTextToSize(`By ${author}`, maxWidth), margin, y);
        doc.setTextColor(0);
    }

    let chapterCount = 0;
    for (const chapterPath of spinePaths) {
        const entry = zip.file(chapterPath) || zip.file(decodeURIComponent(chapterPath));
        if (!entry) continue;

        const html = await entry.async('text');
        const htmlDoc = parser.parseFromString(html, 'text/html');
        htmlDoc.querySelectorAll('script, style, nav').forEach((el) => el.remove());

        const text = (htmlDoc.body?.innerText || htmlDoc.body?.textContent || '')
            .replace(/\r\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
        if (!text) continue;

        doc.addPage();
        chapterCount += 1;
        y = margin;
        doc.setFontSize(fontSize);

        const paragraphs = text.split('\n');
        for (const para of paragraphs) {
            const trimmed = para.trim();
            if (!trimmed) {
                y += lineHeight * 0.5;
                continue;
            }
            const lines = doc.splitTextToSize(trimmed, maxWidth);
            for (const line of lines) {
                if (y + lineHeight > pageHeight - margin) {
                    doc.addPage();
                    y = margin;
                }
                doc.text(line, margin, y);
                y += lineHeight;
            }
        }
    }

    if (chapterCount === 0) {
        throw new Error('No readable chapters found in this EPUB archive.');
    }

    return doc.output('blob');
}

function EpubToPdfTool({ tool }) {
    const [fontSize, setFontSize] = useState(11);

    const handleProcess = async ({ files }) => {
        const results = [];
        for (const file of files) {
            const pdfBlob = await convertEpubToPdf(file, fontSize);
            results.push({
                name: `${file.name.replace(/\.[^.]+$/, '')}.pdf`,
                data: pdfBlob,
                type: 'pdf',
            });
        }
        return results;
    };

    return (
        <GenericFileTool
            tool={tool}
            accept=".epub"
            multiple={true}
            actionLabel="Convert EPUB to PDF"
            onProcess={handleProcess}
        >
            <div className="space-y-3">
                <label htmlFor="epub-font-size" className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                    Body Font Size: {fontSize} pt
                </label>
                <input
                    id="epub-font-size"
                    type="range"
                    min="8"
                    max="16"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full"
                />
                <p className="text-xs text-slate-500">
                    Converts EPUB chapters locally in your browser. DRM-free <code>.epub</code> files supported.
                </p>
            </div>
        </GenericFileTool>
    );
}

export default EpubToPdfTool;
