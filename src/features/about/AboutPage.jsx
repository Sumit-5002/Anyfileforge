import React from 'react';
import { Shield, Lock, Code, Users, Heart, Github, ExternalLink } from 'lucide-react';
import SeoHead from '../../components/meta/SeoHead';
import './AboutPage.css';

function AboutPage() {
    // ... values and stats arrays ...
    const values = [
        {
            icon: Shield,
            title: 'Offline-First Processing',
            description: 'Many tools run in your browser. Selected tools can send files to the AnyFileForge server for processing.'
        },
        {
            icon: Code,
            title: 'Open Source',
            description: 'Audit our code on GitHub to review the tools that run locally and the operations that use the server.'
        },
        {
            icon: Lock,
            title: 'Controlled Data Retention',
            description: 'Offline files stay in your browser. Server mode uploads files for processing and does not provide saved-file storage.'
        },
        {
            icon: Users,
            title: 'For Engineers',
            description: 'Built for those who understand the risks of cloud processing. Keep your intellectual property on your machine.'
        }
    ];

    const stats = [
        { value: '100%', label: 'Browser-Based' },
        { value: '0MB', label: 'Offline Upload' },
        { value: 'Instant', label: 'Processing' },
        { value: 'Privacy', label: 'First' }
    ];

    return (
        <>
            <SeoHead
                title="About Us - AnyFileForge"
                description="AnyFileForge provides browser-based file tools and server processing for selected operations."
            />
            <div className="about-page bg-mesh">
                {/* Hero Section */}
                <section className="about-hero bg-grid">
                    <div className="container">
                        <h1 className="page-title">Why AnyFileForge is Different</h1>
                        <p className="page-subtitle">
                            Most tools force cloud upload. We support both modes:
                            <strong> offline processing in your browser</strong> and
                            <strong> server processing for selected tools</strong>.
                        </p>
                        <div className="dev-notice-box" style={{
                            marginTop: '24px',
                            padding: '16px',
                            background: 'rgba(250, 204, 21, 0.05)',
                            border: '1px solid rgba(250, 204, 21, 0.2)',
                            borderRadius: '8px',
                            fontSize: '0.9rem',
                            color: 'var(--accent-yellow)',
                            maxWidth: '600px',
                            marginInline: 'auto',
                            textAlign: 'center'
                        }}>
                            <strong>Beta Phase:</strong> Offline tools are available in the browser. Server Mode currently supports selected PDF and image operations; some listed features remain under development.
                        </div>
                    </div>
                </section>

                {/* Stats Section */}
                <section className="stats-section">
                    <div className="container">
                        <div className="stats-grid">
                            {stats.map((stat, index) => (
                                <div key={index} className="stat-card card">
                                    <div className="stat-value">{stat.value}</div>
                                    <div className="stat-label">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Comparison Section */}
                <section className="comparison-section container">
                    <h2 className="section-title text-center">Cloud Processing vs. AnyFileForge</h2>
                    <div className="comparison-grid">
                        <div className="comparison-item card">
                            <h3>Standard Cloud Tools</h3>
                            <ul className="comparison-list">
                                <li>❌ Requires cloud upload for all tasks</li>
                                <li>❌ Limited by internet upload speeds</li>
                                <li>❌ No true offline fallback</li>
                                <li>❌ Risk of data breach on server</li>
                            </ul>
                        </div>
                        <div className="comparison-item card highlight">
                            <h3>AnyFileForge (Local)</h3>
                            <ul className="comparison-list">
                                <li>✅ Free offline mode for local processing</li>
                                <li>✅ Server processing for selected PDF and image tools</li>
                                <li>✅ Drive and Dropbox imports when their app keys are configured</li>
                                <li>✅ Temporary uploads are cleaned up after processing</li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Values Section */}
                <section className="values-section">
                    <div className="container">
                        <h2 className="section-title text-center">Our Core Principles</h2>
                        <div className="values-grid">
                            {values.map((value, index) => (
                                <div key={index} className="value-card card">
                                    <div className="value-icon">
                                        <value.icon size={32} color="var(--primary-500)" strokeWidth={2} />
                                    </div>
                                    <h3 className="value-title">{value.title}</h3>
                                    <p className="value-description">{value.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="faq-section container">
                    <h2 className="section-title text-center">Common Questions</h2>
                    <div className="faq-grid">
                        <div className="faq-item">
                            <h4>Do you keep a copy of my processed files?</h4>
                            <p>Offline files stay on your device. Server Mode uploads files for processing; temporary uploads are removed after processing, with cleanup for interrupted requests.</p>
                        </div>
                        <div className="faq-item">
                            <h4>Is it safe for company documents?</h4>
                            <p>Use Offline Mode when files must stay on your device. Server Mode sends files to the backend over HTTPS, so check your organization’s data rules before using it.</p>
                        </div>
                        <div className="faq-item">
                            <h4>What are the system requirements?</h4>
                            <p>Any modern browser (Chrome, Firefox, Safari, Edge). Because processing is local, a device with 4GB+ RAM is recommended for large PDFs.</p>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

export default AboutPage;
