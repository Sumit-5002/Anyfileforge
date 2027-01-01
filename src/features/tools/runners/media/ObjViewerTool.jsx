import React, { useEffect, useRef, useState } from 'react';
import FileUploader from '../../../../components/ui/FileUploader';
import ToolWorkspace from '../common/ToolWorkspace';
import '../common/ToolWorkspace.css';

function parseObj(text) {
    const vertices = [];
    const faces = [];
    for (const rawLine of text.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (line.startsWith('v ')) {
            const parts = line.split(/\s+/).slice(1).map(Number);
            if (parts.length >= 3) vertices.push([parts[0], parts[1], parts[2]]);
        } else if (line.startsWith('f ')) {
            const idxs = line
                .split(/\s+/)
                .slice(1)
                .map((tok) => parseInt(tok.split('/')[0], 10))
                .map((i) => (i < 0 ? vertices.length + i : i - 1));
            for (let i = 1; i + 1 < idxs.length; i += 1) {
                faces.push([idxs[0], idxs[i], idxs[i + 1]]);
            }
        }
    }
    return { vertices, faces };
}

function parseStl(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const headerText = new TextDecoder().decode(bytes.slice(0, Math.min(256, bytes.length)));
    const isAscii = headerText.trimStart().startsWith('solid') && arrayBuffer.byteLength > 84 &&
        (() => {
            const triCount = new DataView(arrayBuffer).getUint32(80, true);
            return 84 + triCount * 50 !== arrayBuffer.byteLength;
        })();

    const vertices = [];
    const faces = [];

    if (isAscii) {
        const text = new TextDecoder().decode(bytes);
        const matches = [...text.matchAll(/vertex\s+([-\d.eE+]+)\s+([-\d.eE+]+)\s+([-\d.eE+]+)/g)];
        for (let i = 0; i + 2 < matches.length; i += 3) {
            const base = vertices.length;
            vertices.push(
                [Number(matches[i][1]), Number(matches[i][2]), Number(matches[i][3])],
                [Number(matches[i + 1][1]), Number(matches[i + 1][2]), Number(matches[i + 1][3])],
                [Number(matches[i + 2][1]), Number(matches[i + 2][2]), Number(matches[i + 2][3])],
            );
            faces.push([base, base + 1, base + 2]);
        }
    } else if (arrayBuffer.byteLength >= 84) {
        const view = new DataView(arrayBuffer);
        const triCount = view.getUint32(80, true);
        let offset = 84;
        for (let t = 0; t < triCount && offset + 50 <= arrayBuffer.byteLength; t += 1) {
            const base = vertices.length;
            for (let v = 0; v < 3; v += 1) {
                const vx = view.getFloat32(offset + 12 + v * 12, true);
                const vy = view.getFloat32(offset + 16 + v * 12, true);
                const vz = view.getFloat32(offset + 20 + v * 12, true);
                vertices.push([vx, vy, vz]);
            }
            faces.push([base, base + 1, base + 2]);
            offset += 50;
        }
    }
    return { vertices, faces };
}

function normalizeMesh(mesh) {
    if (!mesh.vertices.length) return { ...mesh, bbox: [0, 0, 0] };
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (const [x, y, z] of mesh.vertices) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const cz = (minZ + maxZ) / 2;
    const dx = maxX - minX;
    const dy = maxY - minY;
    const dz = maxZ - minZ;
    const scale = Math.max(dx, dy, dz, 1e-6);
    const vertices = mesh.vertices.map(([x, y, z]) => [(x - cx) / scale, (y - cy) / scale, (z - cz) / scale]);
    return { vertices, faces: mesh.faces, bbox: [dx, dy, dz] };
}

function ObjViewerTool({ tool }) {
    const [files, setFiles] = useState([]);
    const [mesh, setMesh] = useState(null);
    const [wireframe, setWireframe] = useState(false);
    const [zoom, setZoom] = useState(1.2);
    const [rot, setRot] = useState({ x: 0.4, y: 0.6 });
    const [error, setError] = useState('');
    const dragRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!mesh || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas;
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, width, height);

        const cosX = Math.cos(rot.x), sinX = Math.sin(rot.x);
        const cosY = Math.cos(rot.y), sinY = Math.sin(rot.y);
        const projected = mesh.vertices.map(([x, y, z]) => {
            const x1 = x * cosY - z * sinY;
            const z1 = x * sinY + z * cosY;
            const y2 = y * cosX - z1 * sinX;
            const z2 = y * sinX + z1 * cosX;
            const dist = 2.6;
            const p = (Math.min(width, height) * 0.7 * zoom) / (dist + z2);
            return [width / 2 + x1 * p, height / 2 - y2 * p, z2, x1, y2, z2];
        });

        const drawFaces = mesh.faces
            .map((f) => {
                const a = projected[f[0]];
                const b = projected[f[1]];
                const c = projected[f[2]];
                if (!a || !b || !c) return null;
                return { a, b, c, depth: (a[2] + b[2] + c[2]) / 3 };
            })
            .filter(Boolean)
            .sort((p, q) => q.depth - p.depth);

        const limit = Math.min(drawFaces.length, 15000);
        for (let i = 0; i < limit; i += 1) {
            const { a, b, c } = drawFaces[i];
            ctx.beginPath();
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
            ctx.lineTo(c[0], c[1]);
            ctx.closePath();

            if (wireframe) {
                ctx.strokeStyle = 'rgba(96, 165, 250, 0.75)';
                ctx.lineWidth = 0.8;
                ctx.stroke();
            } else {
                const ux = b[3] - a[3], uy = b[4] - a[4], uz = b[5] - a[5];
                const vx = c[3] - a[3], vy = c[4] - a[4], vz = c[5] - a[5];
                const nx = uy * vz - uz * vy;
                const ny = uz * vx - ux * vz;
                const nz = ux * vy - uy * vx;
                const len = Math.hypot(nx, ny, nz) || 1;
                const shade = Math.max(0.15, Math.min(1, Math.abs(nz / len) * 0.85 + 0.15));
                const r = Math.round(45 + 140 * shade);
                const g = Math.round(105 + 130 * shade);
                const bl = Math.round(215 + 40 * shade);
                ctx.fillStyle = `rgb(${r},${g},${bl})`;
                ctx.fill();
            }
        }
    }, [mesh, rot, zoom, wireframe]);

    const handleFiles = async (fileList) => {
        const file = Array.from(fileList)[0];
        if (!file) return;
        setFiles([file]);
        setError('');
        try {
            const ext = file.name.split('.').pop().toLowerCase();
            let parsed;
            if (ext === 'obj') parsed = parseObj(await file.text());
            else if (ext === 'stl') parsed = parseStl(await file.arrayBuffer());
            else throw new Error('Supported formats: .obj and .stl');

            if (!parsed.faces.length) throw new Error('No 3D triangles found in file.');
            setMesh(normalizeMesh(parsed));
        } catch (err) {
            setError(err?.message || 'Failed to parse 3D mesh.');
            setMesh(null);
        }
    };

    if (!files.length) {
        return <FileUploader tool={tool} onFilesSelected={handleFiles} multiple={false} accept=".obj,.stl" />;
    }

    return (
        <ToolWorkspace
            tool={tool}
            files={files}
            results={mesh ? [mesh] : []}
            onFilesSelected={handleFiles}
            onReset={() => { setFiles([]); setMesh(null); setError(''); }}
            processing={false}
            onProcess={() => setRot({ x: 0.4, y: 0.6 })}
            actionLabel="Reset Camera"
            sidebar={
                <div className="sidebar-inner flex flex-col gap-4">
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={wireframe} onChange={(e) => setWireframe(e.target.checked)} />
                        Wireframe Mode
                    </label>
                    <div>
                        <label htmlFor="mesh-zoom" className="block text-xs text-slate-400 mb-1">Zoom: {zoom.toFixed(2)}x</label>
                        <input id="mesh-zoom" type="range" min="0.5" max="3" step="0.05" value={zoom}
                            onChange={(e) => setZoom(Number(e.target.value))} className="w-full" />
                    </div>
                    {mesh && (
                        <div className="text-xs text-slate-300 space-y-1 p-3 rounded-xl bg-white/5">
                            <div>Vertices: <strong>{mesh.vertices.length.toLocaleString()}</strong></div>
                            <div>Triangles: <strong>{mesh.faces.length.toLocaleString()}</strong></div>
                            <div>Bounds: <strong>{mesh.bbox.map((v) => v.toFixed(2)).join(' × ')}</strong></div>
                        </div>
                    )}
                    {error && <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">{error}</div>}
                </div>
            }
        >
            <div className="space-y-2">
                <p className="text-xs text-slate-400">Drag on the canvas to orbit rotate the 3D mesh.</p>
                <canvas
                    ref={canvasRef}
                    width={800}
                    height={460}
                    className="w-full rounded-2xl border border-white/10 cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => { dragRef.current = { x: e.clientX, y: e.clientY, rot }; }}
                    onPointerMove={(e) => {
                        if (!dragRef.current) return;
                        const dx = e.clientX - dragRef.current.x;
                        const dy = e.clientY - dragRef.current.y;
                        setRot({ x: dragRef.current.rot.x + dy * 0.01, y: dragRef.current.rot.y + dx * 0.01 });
                    }}
                    onPointerUp={() => { dragRef.current = null; }}
                    onPointerLeave={() => { dragRef.current = null; }}
                />
            </div>
        </ToolWorkspace>
    );
}

export default ObjViewerTool;
