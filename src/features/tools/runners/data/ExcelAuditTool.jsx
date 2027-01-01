import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import FileUploader from '../../../../components/ui/FileUploader';
import ToolWorkspace from '../common/ToolWorkspace';
import '../common/ToolWorkspace.css';

const FORMULA_ERRORS = ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#NULL!'];

function auditWorkbook(workbook, fileName) {
    const sheets = workbook.SheetNames.map((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
        const expectedCols = rows[0]?.length || 0;

        let emptyCells = 0;
        let formulaErrors = 0;
        let raggedRows = 0;
        const rowSignatures = new Set();
        let duplicateRows = 0;

        const colTypes = {};

        rows.forEach((row, rIdx) => {
            if (row.length !== expectedCols) raggedRows += 1;
            const sig = JSON.stringify(row);
            if (rIdx > 0) {
                if (rowSignatures.has(sig)) duplicateRows += 1;
                else rowSignatures.add(sig);
            }

            row.forEach((cell, cIdx) => {
                if (cell === '' || cell === null || cell === undefined) {
                    emptyCells += 1;
                    return;
                }
                const str = String(cell);
                if (FORMULA_ERRORS.includes(str.trim())) {
                    formulaErrors += 1;
                }
                if (rIdx > 0) {
                    if (!colTypes[cIdx]) colTypes[cIdx] = new Set();
                    colTypes[cIdx].add(typeof cell);
                }
            });
        });

        const mixedTypeCols = Object.entries(colTypes)
            .filter(([, types]) => types.size > 1)
            .map(([idx]) => Number(idx) + 1);

        const issues = emptyCells + formulaErrors + raggedRows + duplicateRows + mixedTypeCols.length;
        return {
            sheetName,
            rowCount: rows.length,
            colCount: expectedCols,
            emptyCells,
            formulaErrors,
            raggedRows,
            duplicateRows,
            mixedTypeCols,
            status: issues === 0 ? 'Healthy' : formulaErrors > 0 ? 'Errors Found' : 'Warnings',
        };
    });

    return {
        fileName,
        auditedAt: new Date().toISOString(),
        sheetCount: sheets.length,
        sheets,
    };
}

function ExcelAuditTool({ tool }) {
    const [files, setFiles] = useState([]);
    const [report, setReport] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');

    const handleFiles = (fileList) => {
        const selected = Array.from(fileList);
        setFiles(selected.slice(0, 1));
        setReport(null);
        setError('');
    };

    const runAudit = async () => {
        if (!files.length) return;
        setProcessing(true);
        setError('');
        try {
            const file = files[0];
            const buffer = await file.arrayBuffer();
            const workbook = XLSX.read(buffer, { type: 'array' });
            const result = auditWorkbook(workbook, file.name);
            setReport(result);
        } catch (err) {
            setError(err?.message || 'Failed to audit spreadsheet.');
        } finally {
            setProcessing(false);
        }
    };

    const downloadReport = () => {
        if (!report) return;
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${report.fileName.replace(/\.[^.]+$/, '')}-audit.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    if (!files.length) {
        return <FileUploader tool={tool} onFilesSelected={handleFiles} multiple={false} accept=".xlsx,.xls,.csv,.tsv" />;
    }

    return (
        <ToolWorkspace
            tool={tool}
            files={files}
            results={report ? [report] : []}
            onFilesSelected={handleFiles}
            onReset={() => { setFiles([]); setReport(null); setError(''); }}
            processing={processing}
            onProcess={runAudit}
            actionLabel="Run Audit"
            sidebar={
                <div className="sidebar-inner flex flex-col gap-4">
                    <p className="text-xs text-slate-400">
                        Checks for empty cells, duplicate rows, formula errors, ragged rows, and mixed column data types.
                    </p>
                    {error && <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">{error}</div>}
                    {report && (
                        <button className="btn-primary-gradient py-3 rounded-xl text-xs font-bold uppercase tracking-wider" onClick={downloadReport}>
                            Download JSON Report
                        </button>
                    )}
                </div>
            }
        >
            <div className="space-y-4">
                {!report ? (
                    <div className="p-6 rounded-2xl bg-slate-900/40 border border-white/10 text-sm text-slate-300">
                        Loaded <strong>{files[0].name}</strong> ({(files[0].size / 1024).toFixed(1)} KB). Click <strong>Run Audit</strong> to inspect integrity.
                    </div>
                ) : (
                    report.sheets.map((s) => (
                        <div key={s.sheetName} className="p-5 rounded-2xl bg-slate-900/60 border border-white/10 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-base font-bold text-white">{s.sheetName}</h3>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                    s.status === 'Healthy'
                                        ? 'bg-emerald-500/15 text-emerald-300'
                                        : s.status === 'Errors Found'
                                            ? 'bg-red-500/15 text-red-300'
                                            : 'bg-amber-500/15 text-amber-300'
                                }`}>
                                    {s.status}
                                </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-300">
                                <div className="p-3 rounded-xl bg-white/5">Rows: <strong>{s.rowCount}</strong></div>
                                <div className="p-3 rounded-xl bg-white/5">Columns: <strong>{s.colCount}</strong></div>
                                <div className="p-3 rounded-xl bg-white/5">Empty Cells: <strong>{s.emptyCells}</strong></div>
                                <div className="p-3 rounded-xl bg-white/5">Formula Errors: <strong>{s.formulaErrors}</strong></div>
                                <div className="p-3 rounded-xl bg-white/5">Duplicate Rows: <strong>{s.duplicateRows}</strong></div>
                                <div className="p-3 rounded-xl bg-white/5">Ragged Rows: <strong>{s.raggedRows}</strong></div>
                            </div>
                            {s.mixedTypeCols.length > 0 && (
                                <p className="text-xs text-amber-300">
                                    Mixed data types detected in column(s): {s.mixedTypeCols.join(', ')}
                                </p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </ToolWorkspace>
    );
}

export default ExcelAuditTool;
