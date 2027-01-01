import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Github, Twitter, Mail, Heart, Send, LoaderCircle, CircleCheck, Globe, Linkedin } from 'lucide-react';
import feedbackService from '../../services/feedbackService';
import ROUTES from '../../config/routes';
import LANGUAGES from '../../config/languages';
import './Footer.css';

function Footer() {
    const { i18n, t } = useTranslation();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });
    const [status, setStatus] = useState('idle');
    const [isHidden, setIsHidden] = useState(false);

    React.useEffect(() => {
        const handleWorkspace = (e) => setIsHidden(e.detail.active);
        window.addEventListener('anyfileforge-workspace-active', handleWorkspace);
        return () => window.removeEventListener('anyfileforge-workspace-active', handleWorkspace);
    }, []);

    if (isHidden) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.message) return;

        setStatus('submitting');
        try {
            await feedbackService.submitFeedback(formData);
            setStatus('success');
            setFormData({ name: '', email: '', message: '' });
            setTimeout(() => setStatus('idle'), 5000);
        } catch (error) {
            console.error('Feedback error:', error);
            setStatus('error');
            setTimeout(() => setStatus('idle'), 5000);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    return (
        <footer className="footer bg-mesh">
            <div className="container">
                {/* Visual Feedback Section */}
                <div className="feedback-card fade-in">
                    <div className="feedback-info">
                        <h2>{t('common.feedback', 'We Value Your Feedback')}</h2>
                        <p>{t('common.feedbackDescription', 'AnyFileForge is built for the global research community. Tell us how we can make your workflow faster.')}</p>
                        <ul className="feedback-benefits">
                            <li><CircleCheck size={14} /> Open source contributions welcome</li>
                            <li><CircleCheck size={14} /> Feature requests prioritized</li>
                            <li><CircleCheck size={14} /> 100% Secure communication</li>
                        </ul>
                    </div>

                    <form className="feedback-form" onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <div className="input-group">
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder={t('common.namePlaceholder', 'Your Name')}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder={t('common.emailPlaceholder', 'Your Email')}
                                    required
                                />
                            </div>
                        </div>
                        <div className="input-group">
                            <textarea
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder={t('common.messagePlaceholder', 'Tell us what you think...')}
                                required
                                rows="3"
                            />
                        </div>
                        <button
                            type="submit"
                            className={`btn btn-primary ${status === 'success' ? 'btn-success' : ''}`}
                            disabled={status === 'submitting' || status === 'success'}
                        >
                            {status === 'submitting' ? <LoaderCircle className="spinning" size={18} /> : status === 'success' ? <CircleCheck size={18} /> : <Send size={18} />}
                            {status === 'submitting' ? t('common.sending', 'Processing...') : status === 'success' ? t('common.feedbackSent', 'Sent Successfully!') : t('common.sendFeedback', 'Send Feedback')}
                        </button>
                    </form>
                </div>

                <div className="footer-content">
                    <div className="footer-section">
                        <h3 className="footer-heading">AnyFileForge</h3>
                        <p className="footer-text">The ultimate local-first file utility for engineers and researchers. Privacy guaranteed by mathematics.</p>
                        <div className="social-links">
                            <a href="https://github.com/Sumit-5002" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Visit AnyFileForge on GitHub"><Github size={20} /></a>
                            <a href="https://linkedin.com/in/sumit-prasad-bce2005" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Visit AnyFileForge on LinkedIn"><Linkedin size={20} /></a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Visit AnyFileForge on X (Twitter)"><Twitter size={20} /></a>
                            <a href="mailto:sumitboy2005@gmail.com" className="social-link" aria-label="Send email to AnyFileForge"><Mail size={20} /></a>
                        </div>
                    </div>

                    <div className="footer-section">
                        <h3 className="footer-heading">Solutions</h3>
                        <ul className="footer-links">
                            <li><Link to={ROUTES.TOOLS}>PDF Suite</Link></li>
                            <li><Link to={ROUTES.TOOLS}>Image Engine</Link></li>
                            <li><Link to={ROUTES.TOOLS}>Data Converter</Link></li>
                            <li><Link to={ROUTES.ABOUT}>About AnyFileForge</Link></li>
                            <li><Link to={ROUTES.DEVELOPER}>About the Developer</Link></li>
                            <li><Link to={ROUTES.SUPPORT} style={{ color: 'var(--primary-400)', fontWeight: 'bold' }}>Support the Forge</Link></li>
                        </ul>
                    </div>

                    <div className="footer-section">
                        <h3 className="footer-heading">Legal</h3>
                        <ul className="footer-links">
                            <li><Link to={ROUTES.PRIVACY}>Privacy Policy</Link></li>
                            <li><Link to={ROUTES.TERMS}>Terms of Use</Link></li>
                            <li><Link to={ROUTES.LICENSE}>License</Link></li>
                            <li><Link to={ROUTES.SECURITY}>Security</Link></li>
                        </ul>
                    </div>

                    {/* Language Switcher */}
                    <div className="footer-section">
                        <h3 className="footer-heading">{t('common.language', 'Language')}</h3>
                        <div className="lang-switcher">
                            <Globe size={18} className="lang-icon" />
                            <label htmlFor="footer-lang-select" className="sr-only">Select language</label>
                            <select
                                id="footer-lang-select"
                                onChange={(e) => changeLanguage(e.target.value)}
                                value={i18n.resolvedLanguage || i18n.language?.split('-')[0] || 'en'}
                                className="lang-select"
                            >
                                {LANGUAGES.map(({ code, label }) => (
                                    <option key={code} value={code}>{label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>© {new Date().getFullYear()} AnyFileForge. Built by <span style={{ color: 'var(--primary-500)', fontWeight: 'bold' }}>Group 36</span> with <Heart size={14} fill="var(--primary-500)" color="var(--primary-500)" /> for the research community.</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
