import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCcw } from 'lucide-react';
import SeoHead from '../../components/meta/SeoHead';
import './NotFoundPage.css';

function ServerErrorPage({ onRetry }) {
    const retry = onRetry || (() => window.location.reload());

    return (
        <>
            <SeoHead
                title="500 – Something Went Wrong | AnyFileForge"
                description="AnyFileForge hit an unexpected error. Try again or return to the home page."
                robots="noindex, nofollow"
            />
            <div className="notfound-page bg-mesh server-error-page">
                <div className="notfound-content">
                    <div className="notfound-glow-orb" />
                    <div className="notfound-badge server-error-badge">
                        <AlertTriangle size={14} />
                        <span>Unexpected error</span>
                    </div>
                    <div className="notfound-code">500</div>
                    <h1 className="notfound-title">Something went wrong on our end.</h1>
                    <p className="notfound-desc">
                        The page could not finish loading. Please try again in a moment.
                    </p>
                    <div className="notfound-actions">
                        <button className="btn btn-primary notfound-btn-home" onClick={retry}>
                            <RefreshCcw size={18} />
                            Try Again
                        </button>
                        <Link to="/" className="btn btn-secondary notfound-btn-back">
                            <Home size={18} />
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}

export default ServerErrorPage;
