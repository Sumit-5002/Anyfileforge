import React, { useMemo, Suspense } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ShieldCheck, Info, Terminal } from 'lucide-react';
import { TOOLS } from '../../data/toolsData';
import GoogleAd from '../../components/ui/GoogleAd';
import TOOL_RUNNERS from './runners';
import { useAuth } from '../../contexts/useAuth';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorBoundary from '../../components/ui/ErrorBoundary';
import SeoHead from '../../components/meta/SeoHead';
import NotFoundPage from '../error/NotFoundPage';
import './ToolDetailPage.css';

function ToolDetailPage() {
    const { t } = useTranslation();
    const { toolId } = useParams();
    const { loading } = useAuth();
    const [hasFiles, setHasFiles] = React.useState(false);

    const tool = useMemo(() => {
        let found = null;
        Object.values(TOOLS).forEach(suite => {
            suite.forEach(group => {
                const item = group.tools.find(itemTool => itemTool.id === toolId);
                if (item) {
                    found = { ...item, type: group.category, mode: 'serverless' };
                }
            });
        });
        return found;
    }, [toolId]);

    React.useEffect(() => {
        window.dispatchEvent(new CustomEvent('anyfileforge-workspace-active', { detail: { active: hasFiles } }));
        return () => {
            window.dispatchEvent(new CustomEvent('anyfileforge-workspace-active', { detail: { active: false } }));
        };
    }, [hasFiles]);

    if (loading) return null;
    if (!tool) return <NotFoundPage />;

    const Runner = TOOL_RUNNERS[tool.id];

    const handleFilesAdded = (files) => {
        if (files && files.length > 0) setHasFiles(true);
    };

    return (
        <div className="tool-detail-page bg-mesh min-h-screen">
            <SeoHead
                title={`${tool.name} — Free ${tool.type} Tool | AnyFileForge`}
                description={`${tool.description} Use AnyFileForge's free ${tool.name.toLowerCase()} tool in your browser. Files stay on your device.`}
            />
            <div className="container mx-auto px-4 py-2 md:py-4">
                <Link to="/tools" className="back-link flex items-center gap-2 text-slate-400 hover:text-white transition-all mb-4 w-fit text-xs font-bold uppercase tracking-widest">
                    <ArrowLeft size={16} />
                    {t('common.backToTools', 'Back to Tools')}
                </Link>

                <div className="tool-header fade-in mb-4">
                    <h1 className="tool-title text-4xl md:text-7xl font-black italic tracking-tighter text-white uppercase leading-none">{tool.name}</h1>
                </div>

                <div className="uploader-wrapper fade-in shadow-2xl rounded-[40px] overflow-hidden">
                    {Runner ? (
                        <ErrorBoundary>
                            <Suspense fallback={<div className="p-24 flex items-center justify-center"><LoadingSpinner /></div>}>
                                <Runner tool={tool} onFilesAdded={handleFilesAdded} />
                            </Suspense>
                        </ErrorBoundary>
                    ) : (
                        <div className="server-mode-card tool-dev-card">
                            <div className="server-mode-content">
                                <Terminal size={56} className="tool-dev-icon" />
                                <span className="tool-dev-status">Status: In Development</span>
                                <h2 className="tool-dev-title">Under Development</h2>
                                <p className="tool-dev-description">
                                    <strong>{tool.name}</strong> is in active development.
                                </p>
                                <div className="tool-dev-actions">
                                    <Link to="/tools" className="btn btn-primary btn-large">
                                        Back to Tools
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div style={{ margin: '2rem 0' }}>
                    <GoogleAd slot="YOUR_AD_SLOT_ID_HERE" />
                </div>

                {!hasFiles && (
                    <div className="tool-info-footer mt-24 mb-16 fade-in">
                        <div className="info-grid">
                            <div className="info-item">
                                <div className="info-icon-title flex items-center gap-4 mb-6">
                                    <div className="p-4 bg-primary-500/20 rounded-3xl"><Info size={24} className="text-primary-400" /></div>
                                    <h3 className="text-xl font-black italic tracking-tight text-white">About {tool.name}</h3>
                                </div>
                                <p className="text-slate-400 leading-relaxed text-sm">
                                    {tool.about || `${tool.description} This ${tool.type?.toLowerCase() || 'utility'} tool operates entirely within your browser's private sandbox, ensuring no data ever touches a server.`}
                                </p>
                            </div>
                            <div className="info-item">
                                <div className="info-icon-title flex items-center gap-4 mb-6">
                                    <div className="p-4 bg-emerald-500/20 rounded-3xl"><ShieldCheck size={24} className="text-emerald-400" /></div>
                                    <h3 className="text-xl font-black italic tracking-tight text-white">{tool.privacy_header || '100% Client-Side'}</h3>
                                </div>
                                <p className="text-slate-400 leading-relaxed text-sm">
                                    {tool.privacy || '100% Client-Side execution. We use WebAssembly and modern browser APIs to process your files locally. Your files stay private on your machine.'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ToolDetailPage;
