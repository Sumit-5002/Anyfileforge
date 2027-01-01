import React from 'react';
import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import './ToolCard.css';

function ToolCard({ tool, isSelected, to }) {
    const Icon = tool.icon;
    const modeLabel = tool.serverSupported
        ? 'Browser / Server'
        : tool.mode === 'server'
        ? 'Server'
        : (tool.onlineModeSelected && !tool.serverSupported ? 'Offline only' : 'Offline');
    const modeClass = tool.serverSupported || tool.mode === 'server' ? 'mode-server' : 'mode-serverless';

    const isOnlineWorkspace = typeof window !== 'undefined' && window.localStorage.getItem('anyfileforge_mode') === 'online';
    const showProBadge = tool.isPro && isOnlineWorkspace;

    return (
        <Link
            className={`tool-card card ${isSelected ? 'selected' : ''}`}
            to={to}
        >
            {tool.mode && (
                <span
                    className={`mode-badge ${modeClass}`}
                    aria-label={tool.serverSupported ? 'Available in browser or server mode' : tool.mode === 'server' ? (isOnlineWorkspace ? 'Server Enhanced' : 'Server Optimized (Better Results on Server)') : 'Works offline (serverless)'}
                    title={tool.serverSupported ? 'Choose browser or server processing in the tool' : tool.mode === 'server' ? 'Processed by the AnyFileForge server' : (tool.onlineModeSelected && !tool.serverSupported ? 'Server processing is not connected for this tool yet' : 'Processed in your browser')}
                >
                    {tool.mode === 'server' && !isOnlineWorkspace ? 'Server Optimized' : modeLabel}
                </span>
            )}
            {showProBadge && (
                <span className="pro-badge-tool" aria-label="Premium Feature" title="Premium Feature">
                    <Crown size={12} fill="currentColor" aria-hidden="true" aria-label="Premium icon" />
                    <span>PRO</span>
                </span>
            )}
            <span className="tool-icon" style={{ backgroundColor: `${tool.color}15`, color: tool.color }} aria-hidden="true">
                <Icon size={28} />
            </span>
            <h3 className="tool-name">{tool.name}</h3>
            <p className="tool-description">{tool.description}</p>
            {isSelected && (
                <span className="selected-indicator">
                    <span className="badge badge-success">Selected</span>
                </span>
            )}
        </Link>
    );
}

export default ToolCard;
