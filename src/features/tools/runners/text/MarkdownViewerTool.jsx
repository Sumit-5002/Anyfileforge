import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js';
import katex from 'katex';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import 'highlight.js/styles/github-dark.css';
import 'katex/dist/katex.min.css';
import {
    FileText, Eye, Columns, Upload, Download, Copy, Check,
    Bold, Italic, Code, Link, List, ListOrdered, Quote,
    Table, Minus, Hash, FileCode, Maximize2, Minimize2,
    FileUp, PenLine, Trash2, Sun, Moon, ListTree, Image as ImageIcon,
    FileDown, Link2, Share2
} from 'lucide-react';
import './MarkdownViewerTool.css';

const STORAGE_KEY = 'anyfileforge_mdv_draft';

/* ─── Render LaTeX math inside HTML safely ── */
function renderMathExpressions(markdown) {
    const mathBlocks = [];
    const placeholder = (index) => `%%MDV_MATH_${index}%%`;

    // Protect fenced code blocks and inline code so $ inside code is untouched
    const codeProtected = [];
    let processed = markdown.replace(/(```[\s\S]*?```|`[^`\n]+`)/g, (match) => {
        const idx = codeProtected.length;
        codeProtected.push(match);
        return `%%MDV_CODE_${idx}%%`;
    });

    // Display math: $$...$$
    processed = processed.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
        const idx = mathBlocks.length;
        try {
            mathBlocks.push(katex.renderToString(expr.trim(), { displayMode: true, throwOnError: false }));
        } catch {
            mathBlocks.push(`<pre class="mdv-math-error">${expr}</pre>`);
        }
        return `\n${placeholder(idx)}\n`;
    });

    // Inline math: $...$
    processed = processed.replace(/(?<!\$)\$(?!\$)([^$\n]+?)(?<!\$)\$(?!\$)/g, (_, expr) => {
        const idx = mathBlocks.length;
        try {
            mathBlocks.push(katex.renderToString(expr.trim(), { displayMode: false, throwOnError: false }));
        } catch {
            mathBlocks.push(`<code class="mdv-math-error">${expr}</code>`);
        }
        return placeholder(idx);
    });

    // Restore code blocks before passing to marked
    processed = processed.replace(/%%MDV_CODE_(\d+)%%/g, (_, i) => codeProtected[Number(i)]);

    return { processed, mathBlocks };
}

function restoreMathBlocks(html, mathBlocks) {
    return html.replace(/%%MDV_MATH_(\d+)%%/g, (_, i) => mathBlocks[Number(i)] || '');
}

const slugifyHeading = (text) =>
    String(text || '')
        .toLowerCase()
        .replace(/<[^>]+>/g, '')
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');

/* ────────────────────────────────────────────────────────────────
   Configure marked with GFM, heading anchors, task lists, highlighting
   ──────────────────────────────────────────────────────────────── */
const renderer = new marked.Renderer();

renderer.heading = function (arg1, arg2) {
    const text = (typeof arg1 === 'object' && arg1 !== null) ? (arg1.text || '') : (arg1 || '');
    const depth = (typeof arg1 === 'object' && arg1 !== null) ? (arg1.depth || 1) : (arg2 || 1);
    const id = slugifyHeading(text);
    return `<h${depth} id="${id}">${text}</h${depth}>`;
};

renderer.code = function (arg1, arg2) {
    const text = (typeof arg1 === 'object' && arg1 !== null) ? (arg1.text || '') : (arg1 || '');
    const lang = (typeof arg1 === 'object' && arg1 !== null) ? (arg1.lang || '') : (arg2 || '');
    const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
    let highlighted;
    try {
        highlighted = lang
            ? hljs.highlight(text, { language, ignoreIllegals: true }).value
            : hljs.highlightAuto(text).value;
    } catch {
        highlighted = text;
    }
    const escapedLang = (lang || 'text').replace(/"/g, '&quot;');
    return `<div class="mdv-code-block-wrap">
  <pre data-lang="${escapedLang}"><code class="hljs language-${escapedLang}">${highlighted}</code></pre>
  <button type="button" class="mdv-copy-code-btn">Copy</button>
</div>`;
};

renderer.listitem = function (item) {
    const text = typeof item === 'string' ? item : (item?.text || '');
    const task = typeof item === 'object' && item !== null ? Boolean(item.task) : false;
    const checked = typeof item === 'object' && item !== null ? Boolean(item.checked) : false;
    if (task) {
        return `<li style="list-style:none;margin-left:-1.5em"><input type="checkbox" ${checked ? 'checked' : ''} disabled style="margin-right:6px">${text}</li>`;
    }
    return `<li>${text}</li>`;
};

marked.setOptions({
    renderer,
    gfm: true,
    breaks: true,
    pedantic: false,
});

/* ─── Starter template ─────────────────────── */
const STARTER_TEMPLATE = `# 📝 Markdown Workspace

Welcome to **AnyFileForge Markdown Workspace** — a fast, local-first Markdown editor & viewer inspired by GitHub-style documentation workspaces.

## ✨ Features

- 🔤 **GitHub-Flavored Markdown** (GFM) with tables, task lists & blockquotes
- 🎨 **Syntax Highlighting** for 190+ languages with copy buttons
- 🧮 **LaTeX Math Support** via KaTeX (inline & display blocks)
- 🧭 **Table of Contents (TOC)** outline sidebar
- 🔗 **Synchronized Scrolling** between editor and preview
- 🌗 **Dark & Light Preview Themes** + Fullscreen mode
- 💾 **Export** to \`.md\`, \`.html\`, **PDF**, or **PNG**
- 🔒 **100% Local-First** — auto-saved privately in your browser

---

## 🧮 LaTeX Math Example

Inline math like $E = mc^2$ renders cleanly inside paragraphs.

Display math blocks render centered:

$$
\\int_{0}^{\\infty} e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}
$$

---

## 🔥 Code Highlighting

\`\`\`javascript
function greet(name) {
    return \`Hello, \${name}! Welcome to Markdown Workspace.\`;
}
console.log(greet('World'));
\`\`\`

### Task List

- [x] Open or drag & drop a \`.md\` file
- [x] Live preview with LaTeX & syntax highlighting
- [x] Export to Markdown, HTML, PDF & PNG

### Feature Matrix

| Feature | Status | Notes |
| --- | --- | --- |
| GFM Tables & Task Lists | ✅ Active | Full support |
| Code Highlighting | ✅ Active | 190+ languages |
| LaTeX Math (KaTeX) | ✅ Active | Inline & display |
| TOC Outline & Sync Scroll | ✅ Active | Toggle in toolbar |
| Export (.md / HTML / PDF / PNG) | ✅ Active | 100% client-side |

> _"Markdown is not a replacement for HTML… Markdown's design goal is readability."_
> — John Gruber
`;

/* ─── Helpers ─────────────────────────── */
const computeStats = (text) => {
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text.split('\n').length;
    const readTime = Math.max(1, Math.round(words / 200));
    return { chars, words, lines, readTime };
};

const extractHeadings = (markdown) => {
    const headings = [];
    let inCode = false;
    for (const raw of (markdown || '').split('\n')) {
        if (raw.trim().startsWith('```')) {
            inCode = !inCode;
            continue;
        }
        if (inCode) continue;
        const match = raw.match(/^(#{1,4})\s+(.+)$/);
        if (match) {
            const text = match[2].replace(/[`*_~]/g, '').trim();
            headings.push({ level: match[1].length, text, id: slugifyHeading(text) });
        }
    }
    return headings;
};

/* ─── Line numbers ─────────────────────────── */
const LineNums = React.memo(({ text, scrollRef }) => {
    const count = (text || ' ').split('\n').length;
    const nums = useMemo(
        () => Array.from({ length: count }, (_, i) => i + 1).join('\n') + '\n',
        [count]
    );
    return <div ref={scrollRef} className="mdv-line-nums">{nums}</div>;
});
LineNums.displayName = 'LineNums';

/* ════════════════════════════════════════════
   Main Component
   ════════════════════════════════════════════ */
export default function MarkdownViewerTool() {
    const [content, setContent] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved !== null ? saved : STARTER_TEMPLATE;
        } catch {
            return STARTER_TEMPLATE;
        }
    });
    const [view, setView] = useState('split'); // 'editor' | 'split' | 'preview'
    const [filename, setFilename] = useState('welcome.md');
    const [isDragging, setIsDragging] = useState(false);
    const [copied, setCopied] = useState(false);
    const [shared, setShared] = useState(false);
    const [syncScroll, setSyncScroll] = useState(true);
    const [showToc, setShowToc] = useState(false);
    const [previewTheme, setPreviewTheme] = useState('dark'); // 'dark' | 'light'
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [exporting, setExporting] = useState('');
    const [debouncedContent, setDebouncedContent] = useState(content);
    const isRendering = content !== debouncedContent;

    const fileInputRef = useRef(null);
    const textareaRef = useRef(null);
    const lineNumsRef = useRef(null);
    const previewScrollRef = useRef(null);
    const previewContentRef = useRef(null);
    const isSyncingRef = useRef(false);

    // Debounce preview updates & persist draft locally
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedContent(content);
            try {
                localStorage.setItem(STORAGE_KEY, content);
            } catch {
                // Ignore storage quota errors
            }
        }, 150);
        return () => clearTimeout(timer);
    }, [content]);

    // Render markdown + KaTeX math
    const renderedHtml = useMemo(() => {
        if (!debouncedContent) return '';
        try {
            const { processed, mathBlocks } = renderMathExpressions(debouncedContent);
            const rawHtml = marked.parse(processed);
            return DOMPurify.sanitize(restoreMathBlocks(rawHtml, mathBlocks));
        } catch {
            return '<p style="color:#f87171">Render error</p>';
        }
    }, [debouncedContent]);

    const stats = useMemo(() => computeStats(content), [content]);
    const headings = useMemo(() => extractHeadings(debouncedContent), [debouncedContent]);

    /* ── Synchronized scrolling ────────────── */
    const handleEditorScroll = useCallback((e) => {
        const ta = e.target;
        if (lineNumsRef.current) {
            lineNumsRef.current.scrollTop = ta.scrollTop;
        }
        if (!syncScroll || view !== 'split' || !previewScrollRef.current || isSyncingRef.current) return;
        const maxEditor = ta.scrollHeight - ta.clientHeight;
        if (maxEditor <= 0) return;
        const ratio = ta.scrollTop / maxEditor;
        isSyncingRef.current = true;
        const p = previewScrollRef.current;
        p.scrollTop = ratio * (p.scrollHeight - p.clientHeight);
        requestAnimationFrame(() => { isSyncingRef.current = false; });
    }, [syncScroll, view]);

    const handlePreviewScroll = useCallback((e) => {
        if (!syncScroll || view !== 'split' || !textareaRef.current || isSyncingRef.current) return;
        const p = e.target;
        const maxPreview = p.scrollHeight - p.clientHeight;
        if (maxPreview <= 0) return;
        const ratio = p.scrollTop / maxPreview;
        isSyncingRef.current = true;
        const ta = textareaRef.current;
        ta.scrollTop = ratio * (ta.scrollHeight - ta.clientHeight);
        if (lineNumsRef.current) lineNumsRef.current.scrollTop = ta.scrollTop;
        requestAnimationFrame(() => { isSyncingRef.current = false; });
    }, [syncScroll, view]);

    const jumpToHeading = useCallback((id) => {
        if (!previewContentRef.current) return;
        const el = previewContentRef.current.querySelector(`#${CSS.escape(id)}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, []);

    /* ── File load ─────────────────────────── */
    const loadFile = useCallback((file) => {
        if (!file) return;
        if (!file.name.match(/\.(md|markdown|txt|mdx)$/i)) {
            alert('Please open a .md, .markdown, .txt or .mdx file');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            setContent(e.target.result);
            setFilename(file.name);
        };
        reader.readAsText(file);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) loadFile(file);
    }, [loadFile]);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => setIsDragging(false), []);

    const handleNew = useCallback(() => {
        if (content && !window.confirm('Discard current content and start fresh?')) return;
        setContent(STARTER_TEMPLATE);
        setFilename('untitled.md');
    }, [content]);

    const insertAt = useCallback((before, after = '') => {
        const ta = textareaRef.current;
        if (!ta) return;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const selected = content.slice(start, end);
        const newText = content.slice(0, start) + before + selected + after + content.slice(end);
        setContent(newText);
        setTimeout(() => {
            ta.focus();
            ta.selectionStart = start + before.length;
            ta.selectionEnd = start + before.length + selected.length;
        }, 0);
    }, [content]);

    const handleCopy = useCallback(async () => {
        if (!content) return;
        await navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [content]);

    const handleShare = useCallback(async () => {
        if (!content) return;
        try {
            if (navigator.share) {
                await navigator.share({
                    title: filename || 'Markdown Document',
                    text: content,
                });
            } else {
                await navigator.clipboard.writeText(window.location.href);
            }
            setShared(true);
            setTimeout(() => setShared(false), 2000);
        } catch {
            // Ignore user-cancelled share sheet
        }
    }, [content, filename]);

    const baseName = (filename || 'document').replace(/\.(md|markdown|txt|mdx)$/i, '');

    const exportMd = useCallback(() => {
        const blob = new Blob([content], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${baseName}.md`;
        a.click();
        URL.revokeObjectURL(url);
    }, [content, baseName]);

    const exportHtml = useCallback(() => {
        const isLight = previewTheme === 'light';
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${baseName}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css">
<style>
body { max-width: 820px; margin: 40px auto; padding: 24px; font-family: system-ui, sans-serif; line-height: 1.7; background: ${isLight ? '#ffffff' : '#0f172a'}; color: ${isLight ? '#1e293b' : '#e2e8f0'}; }
code { background: ${isLight ? '#f1f5f9' : '#1e293b'}; border-radius: 4px; padding: 0.2em 0.4em; font-family: monospace; }
pre { background: ${isLight ? '#f8fafc' : '#020617'}; border-radius: 8px; padding: 16px; overflow: auto; }
pre code { background: none; padding: 0; }
blockquote { border-left: 4px solid #3b82f6; margin: 0; padding: 0 1em; opacity: 0.85; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid ${isLight ? '#cbd5e1' : '#334155'}; padding: 8px 12px; }
.mdv-copy-code-btn { display: none; }
</style>
</head>
<body>
${renderedHtml}
</body>
</html>`;
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${baseName}.html`;
        a.click();
        URL.revokeObjectURL(url);
    }, [renderedHtml, baseName, previewTheme]);

    const exportPng = useCallback(async () => {
        if (!previewContentRef.current) return;
        setExporting('png');
        try {
            const canvas = await html2canvas(previewContentRef.current, {
                scale: 2,
                backgroundColor: previewTheme === 'light' ? '#ffffff' : '#090c14',
                useCORS: true,
            });
            canvas.toBlob((blob) => {
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${baseName}.png`;
                a.click();
                URL.revokeObjectURL(url);
            }, 'image/png');
        } finally {
            setExporting('');
        }
    }, [baseName, previewTheme]);

    const exportPdf = useCallback(async () => {
        if (!previewContentRef.current) return;
        setExporting('pdf');
        try {
            const canvas = await html2canvas(previewContentRef.current, {
                scale: 2,
                backgroundColor: previewTheme === 'light' ? '#ffffff' : '#090c14',
                useCORS: true,
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
            const pageW = pdf.internal.pageSize.getWidth();
            const pageH = pdf.internal.pageSize.getHeight();
            const imgW = pageW - 40;
            const imgH = (canvas.height * imgW) / canvas.width;
            let remaining = imgH;
            let offsetY = 20;
            pdf.addImage(imgData, 'PNG', 20, offsetY, imgW, imgH);
            remaining -= (pageH - 40);
            while (remaining > 0) {
                pdf.addPage();
                offsetY = 20 - (imgH - remaining);
                pdf.addImage(imgData, 'PNG', 20, offsetY, imgW, imgH);
                remaining -= (pageH - 40);
            }
            pdf.save(`${baseName}.pdf`);
        } finally {
            setExporting('');
        }
    }, [baseName, previewTheme]);

    const toolbarActions = [
        { icon: <Bold size={14} />, label: 'Bold', before: '**', after: '**' },
        { icon: <Italic size={14} />, label: 'Italic', before: '*', after: '*' },
        { icon: <Code size={14} />, label: 'Inline Code', before: '`', after: '`' },
        { icon: <Hash size={14} />, label: 'Heading', before: '## ' },
        { icon: <Link size={14} />, label: 'Link', before: '[', after: '](url)' },
        { icon: <Quote size={14} />, label: 'Blockquote', before: '> ' },
        { icon: <List size={14} />, label: 'Bullet List', before: '- ' },
        { icon: <ListOrdered size={14} />, label: 'Numbered List', before: '1. ' },
        { icon: <Table size={14} />, label: 'Table', before: '\n| Col 1 | Col 2 | Col 3 |\n|-------|-------|-------|\n| Cell  | Cell  | Cell  |\n' },
        { icon: <Minus size={14} />, label: 'Divider', before: '\n---\n' },
        { icon: <FileCode size={14} />, label: 'Code Block', before: '\n```js\n', after: '\n```\n' },
    ];

    if (!content) {
        return (
            <div
                className={`mdv-root ${isFullscreen ? 'mdv-fullscreen' : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
            >
                {isDragging && (
                    <div className="mdv-drop-overlay">
                        <div className="mdv-drop-overlay-inner">
                            <FileUp size={48} />
                            <h3>Drop Markdown File</h3>
                            <p>.md · .markdown · .txt · .mdx</p>
                        </div>
                    </div>
                )}
                <div className="mdv-upload-zone">
                    <div className="mdv-upload-card">
                        <div className="mdv-upload-icon">
                            <FileText size={34} />
                        </div>
                        <h3>Markdown Workspace</h3>
                        <p>Open a Markdown file to view and edit with live GFM preview, LaTeX math, TOC outline, and PDF/PNG/HTML export.</p>
                        <div>
                            <button className="mdv-upload-btn" onClick={() => fileInputRef.current?.click()}>
                                <Upload size={14} /> Open File
                            </button>
                            <button className="mdv-new-doc-btn" onClick={handleNew}>
                                <PenLine size={13} /> New Doc
                            </button>
                        </div>
                        <p style={{ marginTop: 16, fontSize: 11, color: '#334155' }}>
                            or drag &amp; drop a file anywhere
                        </p>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".md,.markdown,.txt,.mdx"
                            hidden
                            onChange={(e) => loadFile(e.target.files[0])}
                        />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`mdv-root ${isFullscreen ? 'mdv-fullscreen' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
        >
            {isDragging && (
                <div className="mdv-drop-overlay">
                    <div className="mdv-drop-overlay-inner">
                        <FileUp size={48} />
                        <h3>Drop to Open</h3>
                        <p>.md · .markdown · .txt · .mdx</p>
                    </div>
                </div>
            )}

            {/* ── Toolbar (2 clean rows for consistent layout) ── */}
            <div className="mdv-toolbar-stack">
                <div className="mdv-toolbar mdv-toolbar-primary">
                    <div className="mdv-toolbar-group">
                        <div className="mdv-toolbar-title">
                            <div className="tool-icon"><FileText size={15} /></div>
                            <span>Markdown</span>
                        </div>

                        <div className="mdv-toolbar-sep" />

                        <button className="mdv-tool-btn" onClick={() => fileInputRef.current?.click()} title="Open Markdown file">
                            <Upload size={13} /> Open
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".md,.markdown,.txt,.mdx"
                            hidden
                            onChange={(e) => loadFile(e.target.files[0])}
                        />

                        <button className={`mdv-tool-btn ${copied ? 'success' : ''}`} onClick={handleCopy} title="Copy markdown source">
                            {copied ? <Check size={13} /> : <Copy size={13} />}
                            {copied ? 'Copied' : 'Copy'}
                        </button>

                        <button className={`mdv-tool-btn ${shared ? 'success' : ''}`} onClick={handleShare} title="Share document">
                            {shared ? <Check size={13} /> : <Share2 size={13} />}
                            {shared ? 'Shared' : 'Share'}
                        </button>

                        <button
                            className="mdv-tool-btn danger"
                            onClick={() => { if (window.confirm('Clear content?')) { setContent(''); setFilename(''); } }}
                            title="Clear content"
                        >
                            <Trash2 size={13} /> Clear
                        </button>

                        <div className="mdv-toolbar-sep" />

                        <div className="mdv-export-group">
                            <button className="mdv-tool-btn" onClick={exportMd} title="Download as .md">
                                <Download size={13} /> .md
                            </button>
                            <button className="mdv-tool-btn" onClick={exportHtml} title="Export as HTML">
                                <Download size={13} /> HTML
                            </button>
                            <button className="mdv-tool-btn" onClick={exportPdf} disabled={Boolean(exporting) || view === 'editor'} title="Export preview as PDF">
                                <FileDown size={13} /> {exporting === 'pdf' ? '…' : 'PDF'}
                            </button>
                            <button className="mdv-tool-btn" onClick={exportPng} disabled={Boolean(exporting) || view === 'editor'} title="Export preview as PNG">
                                <ImageIcon size={13} /> {exporting === 'png' ? '…' : 'PNG'}
                            </button>
                        </div>
                    </div>

                    <div className="mdv-view-switcher">
                        {[
                            { id: 'editor', label: 'Editor', icon: <PenLine size={13} /> },
                            { id: 'split', label: 'Split', icon: <Columns size={13} /> },
                            { id: 'preview', label: 'Preview', icon: <Eye size={13} /> },
                        ].map((v) => (
                            <button
                                key={v.id}
                                id={`mdv-view-${v.id}`}
                                className={`mdv-view-btn ${view === v.id ? 'active' : ''}`}
                                onClick={() => setView(v.id)}
                                aria-pressed={view === v.id}
                            >
                                {v.icon}
                                <span>{v.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mdv-toolbar mdv-toolbar-secondary">
                    <div className="mdv-toolbar-group">
                        {toolbarActions.map((act, i) => (
                            <button
                                key={i}
                                className="mdv-tool-btn icon-only"
                                onClick={() => insertAt(act.before, act.after)}
                                title={act.label}
                                aria-label={act.label}
                            >
                                {act.icon}
                            </button>
                        ))}
                    </div>

                    <div className="mdv-toolbar-group">
                        <button
                            className={`mdv-tool-btn ${showToc ? 'active' : ''}`}
                            onClick={() => setShowToc((prev) => !prev)}
                            title="Toggle Table of Contents"
                        >
                            <ListTree size={13} /> TOC
                        </button>
                        <button
                            className={`mdv-tool-btn ${syncScroll ? 'active' : ''}`}
                            onClick={() => setSyncScroll((prev) => !prev)}
                            title="Toggle synchronized scrolling"
                        >
                            <Link2 size={13} /> Sync
                        </button>
                        <button
                            className="mdv-tool-btn icon-only"
                            onClick={() => setPreviewTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                            title={`Switch preview to ${previewTheme === 'dark' ? 'light' : 'dark'} theme`}
                            aria-label="Toggle preview theme"
                        >
                            {previewTheme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                        </button>
                        <button
                            className="mdv-tool-btn icon-only"
                            onClick={() => setIsFullscreen((f) => !f)}
                            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                            aria-label="Toggle fullscreen"
                        >
                            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Stats Bar ── */}
            <div className="mdv-stats-bar">
                {filename && (
                    <div className="mdv-filename-badge">
                        <FileText size={10} /> {filename}
                    </div>
                )}
                <div className="mdv-stat-item">Words: <span className="val">{stats.words.toLocaleString()}</span></div>
                <div className="mdv-stat-item">Chars: <span className="val">{stats.chars.toLocaleString()}</span></div>
                <div className="mdv-stat-item">Lines: <span className="val">{stats.lines.toLocaleString()}</span></div>
                <div className="mdv-stat-item">Read: <span className="val">{stats.readTime} min</span></div>
                <div className="mdv-stat-item">Headings: <span className="val">{headings.length}</span></div>
            </div>

            {/* ── Body ── */}
            <div className="mdv-body">
                {showToc && (
                    <aside className="mdv-toc-pane">
                        <div className="mdv-pane-header">
                            <div className="mdv-pane-title"><ListTree size={12} /> Outline</div>
                        </div>
                        <div className="mdv-toc-list">
                            {headings.length === 0 ? (
                                <p className="mdv-toc-empty">No headings found.</p>
                            ) : (
                                headings.map((h, i) => (
                                    <button
                                        key={`${h.id}-${i}`}
                                        type="button"
                                        className={`mdv-toc-item mdv-toc-level-${h.level}`}
                                        onClick={() => jumpToHeading(h.id)}
                                    >
                                        {h.text}
                                    </button>
                                ))
                            )}
                        </div>
                    </aside>
                )}

                {(view === 'editor' || view === 'split') && (
                    <div className="mdv-editor-pane">
                        <div className="mdv-pane-header">
                            <div className="mdv-pane-title"><PenLine size={12} /> Editor</div>
                            <span style={{ fontSize: 10, color: '#475569', fontWeight: 700 }}>.MD SOURCE</span>
                        </div>
                        <div className="mdv-editor-inner">
                            <LineNums text={content} scrollRef={lineNumsRef} />
                            <textarea
                                ref={textareaRef}
                                id="mdv-editor-textarea"
                                className="mdv-textarea"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                onScroll={handleEditorScroll}
                                placeholder="# Start writing Markdown here..."
                                spellCheck={false}
                                autoComplete="off"
                                autoCorrect="off"
                                autoCapitalize="off"
                            />
                        </div>
                    </div>
                )}

                {(view === 'preview' || view === 'split') && (
                    <div className={`mdv-preview-pane ${previewTheme === 'light' ? 'mdv-preview-light' : ''}`}>
                        <div className="mdv-pane-header">
                            <div className="mdv-pane-title mdv-pane-title-preview"><Eye size={12} /> Preview</div>
                            <span style={{ fontSize: 10, color: isRendering ? '#facc15' : '#475569', fontWeight: 700, transition: 'color 0.2s' }}>
                                {isRendering ? 'Updating…' : 'GFM + KATEX'}
                            </span>
                        </div>
                        <div ref={previewScrollRef} onScroll={handlePreviewScroll} className="mdv-preview-scroll">
                            {renderedHtml ? (
                                <div
                                    ref={previewContentRef}
                                    className="mdv-preview-content"
                                    onClick={(e) => {
                                        const btn = e.target.closest?.('.mdv-copy-code-btn');
                                        if (!btn) return;
                                        const pre = btn.parentNode?.querySelector('pre');
                                        if (!pre) return;
                                        navigator.clipboard?.writeText(pre.innerText).then(() => {
                                            btn.textContent = 'Copied!';
                                            btn.classList.add('copied');
                                            setTimeout(() => {
                                                btn.textContent = 'Copy';
                                                btn.classList.remove('copied');
                                            }, 2000);
                                        });
                                    }}
                                    dangerouslySetInnerHTML={{ __html: renderedHtml }}
                                />
                            ) : (
                                <div className="mdv-empty-preview">
                                    <Eye size={48} style={{ opacity: 0.15 }} />
                                    <h4>Preview is empty</h4>
                                    <p>Start typing in the editor to see a live render here.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
