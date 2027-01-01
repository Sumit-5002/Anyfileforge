import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import GenericFileTool from '../common/GenericFileTool';

function CsvToExcelTool({ tool }) {
    const [sheetName, setSheetName] = useState('Sheet1');
    const [summary, setSummary] = useState(null);

    const handleProcess = async ({ files }) => {
        const results = [];
        let totalRows = 0;
        let totalCols = 0;

        for (const file of files) {
            const text = await file.text();
            const workbook = XLSX.read(text, { type: 'string' });
            const firstSheet = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheet];
            const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            totalRows += rows.length;
            totalCols = Math.max(totalCols, rows[0]?.length || 0);

            const outWorkbook = XLSX.utils.book_new();
            const cleanSheetName = (sheetName || 'Sheet1').slice(0, 31).replace(/[\\/?*[\]]/g, '_');
            XLSX.utils.book_append_sheet(outWorkbook, worksheet, cleanSheetName);

            const buffer = XLSX.write(outWorkbook, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            const baseName = file.name.replace(/\.[^.]+$/, '');
            results.push({
                name: `${baseName}.xlsx`,
                data: blob,
                type: 'blob',
            });
        }

        setSummary({ files: files.length, rows: totalRows, cols: totalCols });
        return results;
    };

    return (
        <GenericFileTool
            tool={tool}
            accept=".csv,.tsv,.txt"
            multiple={true}
            actionLabel="Convert to XLSX"
            onProcess={handleProcess}
        >
            <div className="space-y-4">
                <div>
                    <label htmlFor="csv-sheet-name" className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Worksheet Name
                    </label>
                    <input
                        id="csv-sheet-name"
                        type="text"
                        value={sheetName}
                        onChange={(e) => setSheetName(e.target.value)}
                        maxLength={31}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900/70 border border-white/10 text-slate-100 text-sm"
                        placeholder="Sheet1"
                    />
                </div>
                {summary && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 space-y-1">
                        <div>Converted <strong>{summary.files}</strong> file(s)</div>
                        <div>Rows: <strong>{summary.rows}</strong> | Columns: <strong>{summary.cols}</strong></div>
                    </div>
                )}
            </div>
        </GenericFileTool>
    );
}

export default CsvToExcelTool;
