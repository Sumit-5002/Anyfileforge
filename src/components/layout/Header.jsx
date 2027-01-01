import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, Hammer, ChevronDown, FileText, ImageIcon, Layers, Cpu, Crown, ShieldCheck, Zap, Info, CircleHelp, Globe, User, LogOut, CreditCard, Lock, LayoutGrid, Heart, ChevronRight, Smartphone, Monitor, Briefcase, FileSignature, Code, Headphones, CircleHelp as FaqIcon, Eye, EyeOff } from 'lucide-react';
import { useDeviceType } from '../../hooks/useDeviceType';
import { TOOLS } from '../../data/toolsData';
import InstallPwa from '../pwa/InstallPwa';
import { useAuth } from '../../contexts/useAuth';
import UserAvatar from '../ui/UserAvatar';
import LANGUAGES from '../../config/languages';
import './Header.css';

const Logo = ({ onClick }) => (
    <Link to="/" className="logo-container" onClick={onClick}>
        <div className="logo-icon-wrapper">
            <img
                src="/icon-192.png"
                alt=""
                aria-hidden="true"
                width="192"
                height="192"
                className="logo-img"
            />
        </div>
        <span className="logo-text">ANYFILE<span className="forge-text">FORGE</span></span>
    </Link>
);

function Header() {
    const { isMobile } = useDeviceType();
    const { user, userData, logout } = useAuth();
    const { i18n, t } = useTranslation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isGridOpen, setIsGridOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [isHelpOpen, setIsHelpOpen] = useState(false);
    const [isLanguageOpen, setIsLanguageOpen] = useState(false);

    // Body overflow management for mobile menus
    useEffect(() => {
        if ((isMenuOpen || isGridOpen) && isMobile) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isMenuOpen, isGridOpen, isMobile]);

    const toggleDropdown = (name) => {
        if (activeDropdown === name) setActiveDropdown(null);
        else setActiveDropdown(name);
    };

    const handleLogoClick = () => {
        setIsMenuOpen(false);
        setIsGridOpen(false);
    };

    return (
        <header className="header" onMouseLeave={() => !isMobile && setActiveDropdown(null)}>
            <div className="container header-container">
                {/* Desktop Logo */}
                <div className="desktop-only">
                    <Logo onClick={handleLogoClick} />
                </div>

                {/* Mobile Header Row */}
                <div className="mobile-header-row">
                    <button
                        type="button"
                        className={`mobile-menu-btn ${isMenuOpen ? 'is-active' : ''}`}
                        onClick={() => { setIsMenuOpen(!isMenuOpen); setIsGridOpen(false); }}
                        aria-label={t('common.menu', 'Toggle menu')}
                        aria-expanded={isMenuOpen}
                        aria-controls="mobile-nav-drawer"
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>

                    <div className="mobile-center">
                        <Logo onClick={handleLogoClick} />
                    </div>

                    <button
                        type="button"
                        className={`mobile-grid-btn ${isGridOpen ? 'is-active' : ''}`}
                        onClick={() => { setIsGridOpen(!isGridOpen); setIsMenuOpen(false); }}
                        aria-label={t('common.allForgeTools', 'View all tools')}
                        aria-expanded={isGridOpen}
                        aria-controls="mobile-tools-grid"
                    >
                        {isGridOpen ? <X size={24} /> : <LayoutGrid size={24} />}
                    </button>
                </div>

                {/* Desktop Navigation */}
                <nav className="desktop-nav">
                    <Link to="/projects" className="nav-link bold">{t('common.projects', 'PROJECTS')}</Link>
                    <div className="nav-item-dropdown" onMouseEnter={() => !isMobile && setActiveDropdown('pdf')}>
                        <button className={`nav-link-btn ${activeDropdown === 'pdf' ? 'active' : ''}`} onClick={() => toggleDropdown('pdf')}>
                            {t('common.pdfTools', 'PDF SUITE')} <ChevronDown size={14} />
                        </button>
                        {activeDropdown === 'pdf' && (
                            <div className="mega-menu">
                                <div className="mega-menu-grid">
                                    {TOOLS.pdf.map((cat, idx) => (
                                        <div key={idx} className="mega-col">
                                            <h4 className="mega-title">{cat.category}</h4>
                                            {cat.tools.slice(0, 8).map(tool => (
                                                <Link key={tool.id} to={`/tools/${tool.id}`} className="mega-item" onClick={() => setActiveDropdown(null)}>
                                                    <div className="mega-icon-wrapper" style={{ color: tool.color }}>
                                                        <tool.icon size={18} />
                                                    </div>
                                                    {tool.name}
                                                </Link>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="nav-item-dropdown" onMouseEnter={() => !isMobile && setActiveDropdown('image')}>
                        <button className={`nav-link-btn ${activeDropdown === 'image' ? 'active' : ''}`} onClick={() => toggleDropdown('image')}>
                            {t('common.imageTools', 'IMAGE ENGINE')} <ChevronDown size={14} />
                        </button>
                        {activeDropdown === 'image' && (
                            <div className="mega-menu">
                                <div className="mega-menu-grid">
                                    {TOOLS.image.map((cat, idx) => (
                                        <div key={idx} className="mega-col">
                                            <h4 className="mega-title">{cat.category}</h4>
                                            {cat.tools.map(tool => (
                                                <Link key={tool.id} to={`/tools/${tool.id}`} className="mega-item" onClick={() => setActiveDropdown(null)}>
                                                    <div className="mega-icon-wrapper" style={{ color: tool.color }}>
                                                        <tool.icon size={18} />
                                                    </div>
                                                    {tool.name}
                                                </Link>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="nav-item-dropdown" onMouseEnter={() => !isMobile && setActiveDropdown('data')}>
                        <button className={`nav-link-btn ${activeDropdown === 'data' ? 'active' : ''}`} onClick={() => toggleDropdown('data')}>
                            {t('common.dataForge', 'DATA FORGE')} <ChevronDown size={14} />
                        </button>
                        {activeDropdown === 'data' && (
                            <div className="mega-menu">
                                <div className="mega-menu-grid">
                                    <div className="mega-col">
                                        <h4 className="mega-title">{t('common.engineerTools', 'ENGINEER TOOLS')}</h4>
                                        {TOOLS.engineer?.flatMap(cat => cat.tools || []).map(tool => (
                                            <Link key={tool.id} to={`/tools/${tool.id}`} className="mega-item" onClick={() => setActiveDropdown(null)}>
                                                <div className="mega-icon-wrapper" style={{ color: tool.color }}>
                                                    <tool.icon size={18} />
                                                </div>
                                                {tool.name}
                                            </Link>
                                        ))}
                                    </div>
                                    <div className="mega-col">
                                        <h4 className="mega-title">{t('common.researcherTools', 'RESEARCHER TOOLS')}</h4>
                                        {TOOLS.researcher?.flatMap(cat => cat.tools || []).map(tool => (
                                            <Link key={tool.id} to={`/tools/${tool.id}`} className="mega-item" onClick={() => setActiveDropdown(null)}>
                                                <div className="mega-icon-wrapper" style={{ color: tool.color }}>
                                                    <tool.icon size={18} />
                                                </div>
                                                {tool.name}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <Link to="/support" className="nav-link bold">{t('common.support', 'SUPPORT')}</Link>
                </nav>

                <div className="header-actions">
                    <InstallPwa />
                    <label className="header-language-picker">
                        <Globe size={16} aria-hidden="true" />
                        <span className="sr-only">{t('common.language', 'Language')}</span>
                        <select
                            aria-label={t('common.language', 'Language')}
                            value={i18n.resolvedLanguage || i18n.language?.split('-')[0] || 'en'}
                            onChange={(event) => i18n.changeLanguage(event.target.value)}
                        >
                            {LANGUAGES.map(({ code, label }) => (
                                <option key={code} value={code}>{label}</option>
                            ))}
                        </select>
                    </label>
                    {user ? (
                        <>
                            <Link to="/profile" className="nav-link login-link">{t('common.profile', 'Profile')}</Link>
                            <button className="btn btn-secondary logout-btn flex items-center gap-2" onClick={logout}>
                                <LogOut size={16} />
                                <span>{t('common.logout', 'Logout')}</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link login-link">{t('common.login', 'Login')}</Link>
                            <Link to="/signup" className="btn btn-primary signup-btn">{t('common.signup', 'Sign up')}</Link>
                        </>
                    )}
                </div>
            </div>

            {/* Mobile Navigation Drawer (3-Line Menu) */}
            {isMenuOpen && (
                <div className="mobile-nav-overlay" onClick={() => setIsMenuOpen(false)}>
                    <div id="mobile-nav-drawer" className="mobile-nav-slide-up" onClick={(e) => e.stopPropagation()}>
                        <div className="mobile-nav-top">
                            <span className="mobile-nav-brand">{t('common.menu', 'Menu')}</span>
                            <button type="button" className="mobile-nav-close" onClick={() => setIsMenuOpen(false)} aria-label={t('common.close', 'Close menu')}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="mobile-nav-body">
                            <div className="menu-comp">
                                {/* Navigation Section */}
                                <div className="menu-comp__section">
                                    <Link to="/projects" className="navbar__item" onClick={() => setIsMenuOpen(false)}>
                                        <div className="navbar__item__icon"><Layers size={20} /></div>
                                        <div className="navbar__item__title">{t('common.myProjects', 'My Projects')}</div>
                                        <div className="navbar__item__go"><ChevronRight size={16} /></div>
                                    </Link>
                                </div>

                                {/* Other Products Section */}
                                <div className="menu-comp__section border-top">
                                    <h4 className="nav__title">OTHER PRODUCTS</h4>
                                    <div className="navbar__item">
                                        <div className="navbar__item__icon"><Cpu size={20} /></div>
                                        <div className="navbar__item__content">
                                            <div className="navbar__item__title">AnyForge AI</div>
                                            <div className="navbar__item__description">Smart document analysis & automation (Coming Soon)</div>
                                        </div>
                                    </div>
                                    <div className="navbar__item">
                                        <div className="navbar__item__icon"><Code size={20} /></div>
                                        <div className="navbar__item__content">
                                            <div className="navbar__item__title">AnyForge API</div>
                                            <div className="navbar__item__description">Developer SDK for local file processing (Coming Soon)</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Solutions Section */}
                                <div className="menu-comp__section border-top">
                                    <h4 className="nav__title">SOLUTIONS</h4>
                                    <div className="navbar__item">
                                        <div className="navbar__item__icon"><Briefcase size={20} /></div>
                                        <div className="navbar__item__content">
                                            <div className="navbar__item__title">AnyForge Business</div>
                                            <div className="navbar__item__description">Streamlined PDF editing and workflows for teams (Coming Soon)</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Applications */}
                                <div className="menu-comp__section border-top">
                                    <h4 className="nav__title">APPLICATIONS</h4>
                                    <div className="navbar__item">
                                        <div className="navbar__item__icon"><Monitor size={20} /></div>
                                        <div className="navbar__item__content">
                                            <div className="navbar__item__title">Desktop App</div>
                                            <div className="navbar__item__description">Native Windows & Mac experience (Coming Soon)</div>
                                        </div>
                                    </div>
                                    <div className="navbar__item">
                                        <div className="navbar__item__icon"><Smartphone size={20} /></div>
                                        <div className="navbar__item__content">
                                            <div className="navbar__item__title">Mobile App</div>
                                            <div className="navbar__item__description">Forge files on iOS & Android (Coming Soon)</div>
                                        </div>
                                    </div>
                                </div>

                                {/* General Links */}
                                <div className="menu-comp__section border-top pt-16">
                                    <div className="mobile-install-wrap">
                                        <InstallPwa />
                                    </div>

                                    <Link to="/support" className="navbar__item navbar__item--xs" onClick={() => setIsMenuOpen(false)}>
                                        <div className="navbar__item__icon"><Heart size={18} /></div>
                                        <div className="navbar__item__title">{t('common.support', 'Support')}</div>
                                    </Link>
                                    <Link to="/privacy" className="navbar__item navbar__item--xs" onClick={() => setIsMenuOpen(false)}>
                                        <div className="navbar__item__icon"><ShieldCheck size={18} /></div>
                                        <div className="navbar__item__title">{t('common.security', 'Security')}</div>
                                    </Link>
                                    <Link to="/tools" className="navbar__item navbar__item--xs" onClick={() => setIsMenuOpen(false)}>
                                        <div className="navbar__item__icon"><LayoutGrid size={18} /></div>
                                        <div className="navbar__item__title">{t('common.features', 'Features')}</div>
                                    </Link>
                                    <Link to="/about" className="navbar__item navbar__item--xs" onClick={() => setIsMenuOpen(false)}>
                                        <div className="navbar__item__icon"><Info size={18} /></div>
                                        <div className="navbar__item__title">{t('common.about', 'About us')}</div>
                                    </Link>

                                    <div className="divider"></div>

                                    <button
                                        type="button"
                                        className="navbar__item navbar__item--xs navbar__item--toggle"
                                        onClick={() => {
                                            setIsHelpOpen((v) => !v);
                                            setIsLanguageOpen(false);
                                        }}
                                        aria-expanded={isHelpOpen}
                                    >
                                        <div className="navbar__item__icon"><CircleHelp size={18} /></div>
                                        <div className="navbar__item__title">{t('common.help', 'Help')}</div>
                                        <div className={`navbar__item__go ${isHelpOpen ? 'is-open' : ''}`}><ChevronDown size={16} /></div>
                                    </button>
                                    {isHelpOpen && (
                                        <div className="mobile-submenu">
                                            <Link to="/about" className="navbar__item navbar__item--xs mobile-submenu__item" onClick={() => { setIsMenuOpen(false); setIsHelpOpen(false); }}>
                                                <div className="navbar__item__icon"><Info size={18} /></div>
                                                <div className="navbar__item__title">{t('common.about', 'About')}</div>
                                            </Link>
                                            <Link to="/dev" className="navbar__item navbar__item--xs mobile-submenu__item" onClick={() => { setIsMenuOpen(false); setIsHelpOpen(false); }}>
                                                <div className="navbar__item__icon"><User size={18} /></div>
                                                <div className="navbar__item__title">{t('common.developer', 'Developer')}</div>
                                            </Link>
                                            <Link to="/privacy" className="navbar__item navbar__item--xs mobile-submenu__item" onClick={() => { setIsMenuOpen(false); setIsHelpOpen(false); }}>
                                                <div className="navbar__item__icon"><Lock size={18} /></div>
                                                <div className="navbar__item__title">{t('common.privacy', 'Privacy')}</div>
                                            </Link>
                                            <Link to="/terms" className="navbar__item navbar__item--xs mobile-submenu__item" onClick={() => { setIsMenuOpen(false); setIsHelpOpen(false); }}>
                                                <div className="navbar__item__icon"><FileText size={18} /></div>
                                                <div className="navbar__item__title">{t('common.terms', 'Terms')}</div>
                                            </Link>
                                            <Link to="/license" className="navbar__item navbar__item--xs mobile-submenu__item" onClick={() => { setIsMenuOpen(false); setIsHelpOpen(false); }}>
                                                <div className="navbar__item__icon"><Crown size={18} /></div>
                                                <div className="navbar__item__title">{t('common.license', 'License')}</div>
                                            </Link>
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        className="navbar__item navbar__item--xs navbar__item--toggle"
                                        onClick={() => {
                                            setIsLanguageOpen((v) => !v);
                                            setIsHelpOpen(false);
                                        }}
                                        aria-expanded={isLanguageOpen}
                                    >
                                        <div className="navbar__item__icon"><Globe size={18} /></div>
                                        <div className="navbar__item__title">{t('common.language', 'Language')}</div>
                                        <div className={`navbar__item__go ${isLanguageOpen ? 'is-open' : ''}`}><ChevronDown size={16} /></div>
                                    </button>
                                    {isLanguageOpen && (
                                        <div className="mobile-submenu">
                                            {LANGUAGES.map((opt) => (
                                                <button
                                                    key={opt.code}
                                                    type="button"
                                                    className={`navbar__item navbar__item--xs mobile-submenu__item mobile-lang-option ${i18n.language?.startsWith(opt.code) ? 'is-active' : ''}`}
                                                    onClick={() => {
                                                        i18n.changeLanguage(opt.code);
                                                        setIsLanguageOpen(false);
                                                    }}
                                                >
                                                    <div className="navbar__item__title">{opt.label}</div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Account Area */}
                                <div className="menu-comp__section auth-section">
                                    {user ? (
                                        <div className="mobile-auth-buttons">
                                            <Link to="/profile" className="navbar__item" onClick={() => setIsMenuOpen(false)}>
                                                <div className="navbar__item__icon"><UserAvatar user={user} userData={userData} size={20} /></div>
                                                <div className="navbar__item__title">Profile Settings</div>
                                            </Link>
                                            <button className="btn btn-secondary btn-full logout-btn mt-8 flex items-center justify-center gap-2" onClick={() => { logout(); setIsMenuOpen(false); }}>
                                                <LogOut size={20}/>
                                                <span>{t('common.logout', 'Logout')}</span>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="mobile-auth-buttons">
                                            <Link to="/login" className="btn btn-secondary btn-full" onClick={() => setIsMenuOpen(false)}>{t('common.login', 'Login')}</Link>
                                            <Link to="/signup" className="btn btn-primary btn-full mt-12" onClick={() => setIsMenuOpen(false)}>{t('common.signup', 'Sign Up')}</Link>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile All Tools Overlay (4-Box Grid) */}
            {isGridOpen && (
                <div className="mobile-grid-overlay" onClick={() => setIsGridOpen(false)}>
                    <div id="mobile-tools-grid" className="mobile-grid-content" onClick={(e) => e.stopPropagation()}>
                        <div className="mobile-grid-header">
                            <span className="grid-title">{t('common.allForgeTools', 'All Forge Tools')}</span>
                            <button type="button" className="grid-close" onClick={() => setIsGridOpen(false)} aria-label={t('common.close', 'Close')}><X size={24} /></button>
                        </div>
                        <div className="grid-scroll-body">
                            <ul className="grid-suite-list">
                                {/* PDF Tools Grid */}
                                <div className="grid-suite-section">
                                    <h3 className="section-divider-text">PDF TOOLS</h3>
                                    {TOOLS.pdf.map((category, idx) => (
                                        <li key={`pdf-${idx}`} className="grid-suite-item">
                                            <div className="grid-category-title">{category.category}</div>
                                            <ul className="grid-sub-list">
                                                {category.tools.map(tool => (
                                                    <li key={tool.id}>
                                                        <Link
                                                            to={`/tools/${tool.id}`}
                                                            className="grid-tool-link"
                                                            onClick={() => setIsGridOpen(false)}
                                                        >
                                                            <tool.icon size={16} className="tool-ico" style={{ color: tool.color }} />
                                                            <span>{tool.name}</span>
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </li>
                                    ))}
                                </div>

                                {/* Image Tools Grid */}
                                <div className="grid-suite-section border-top mt-24 pt-24">
                                    <h3 className="section-divider-text">IMAGE TOOLS</h3>
                                    {TOOLS.image.map((category, idx) => (
                                        <li key={`img-${idx}`} className="grid-suite-item">
                                            <div className="grid-category-title">{category.category}</div>
                                            <ul className="grid-sub-list">
                                                {category.tools.map(tool => (
                                                    <li key={tool.id}>
                                                        <Link
                                                            to={`/tools/${tool.id}`}
                                                            className="grid-tool-link"
                                                            onClick={() => setIsGridOpen(false)}
                                                        >
                                                            <tool.icon size={16} className="tool-ico" style={{ color: tool.color }} />
                                                            <span>{tool.name}</span>
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </li>
                                    ))}
                                </div>

                                {/* Engineer Tools Grid */}
                                <div className="grid-suite-section border-top mt-24 pt-24">
                                    <h3 className="section-divider-text">ENGINEER TOOLS</h3>
                                    {TOOLS.engineer.map((category, idx) => (
                                        <li key={`eng-${idx}`} className="grid-suite-item">
                                            <div className="grid-category-title">{category.category}</div>
                                            <ul className="grid-sub-list">
                                                {category.tools.map(tool => (
                                                    <li key={tool.id}>
                                                        <Link
                                                            to={`/tools/${tool.id}`}
                                                            className="grid-tool-link"
                                                            onClick={() => setIsGridOpen(false)}
                                                        >
                                                            <tool.icon size={16} className="tool-ico" style={{ color: tool.color }} />
                                                            <span>{tool.name}</span>
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </li>
                                    ))}
                                </div>

                                {/* Researcher Tools Grid */}
                                <div className="grid-suite-section border-top mt-24 pt-24">
                                    <h3 className="section-divider-text">RESEARCHER TOOLS</h3>
                                    {TOOLS.researcher.map((category, idx) => (
                                        <li key={`res-${idx}`} className="grid-suite-item">
                                            <div className="grid-category-title">{category.category}</div>
                                            <ul className="grid-sub-list">
                                                {category.tools.map(tool => (
                                                    <li key={tool.id}>
                                                        <Link
                                                            to={`/tools/${tool.id}`}
                                                            className="grid-tool-link"
                                                            onClick={() => setIsGridOpen(false)}
                                                        >
                                                            <tool.icon size={16} className="tool-ico" style={{ color: tool.color }} />
                                                            <span>{tool.name}</span>
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </li>
                                    ))}
                                </div>
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Header;
