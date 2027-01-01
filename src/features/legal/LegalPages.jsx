import React from 'react';
import SimplePage from './SimplePage';
import SeoHead from '../../components/meta/SeoHead';

export function PrivacyPage() {
    const content = [
        {
            heading: 'Mode-Based Processing',
            text: 'AnyFileForge supports two modes. Offline mode processes files locally on your machine. Server Mode sends files to the backend for selected operations and requires signing in.'
        },
        {
            heading: 'Offline Privacy by Default',
            text: 'In Offline mode, processing (merging, splitting, converting) is handled in your browser using WebAssembly. Your file data stays on your physical device.',
            list: [
                'Offline mode: local-only and serverless.',
                'Online mode: server-side processing is available on paid plans.',
                'Server storage is optional and only used when you opt in.'
            ]
        },
        {
            heading: 'Advertising and Google AdSense',
            text: 'This site includes Google AdSense integration and may display ads when advertising is enabled for the site. If ads are served, Google and its advertising partners may use cookies or similar technologies and process information such as your IP address and browser or device identifiers to deliver and measure ads, and to personalize them where permitted by your choices and applicable requirements. For visitors in the EEA, UK, and Switzerland, Google requires publishers serving ads to use a Google-certified consent management platform integrated with the IAB Transparency and Consent Framework. Google’s Privacy Policy: https://policies.google.com/privacy.'
        },
        {
            heading: 'Firebase and Feedback',
            text: 'We use Firebase Authentication for accounts, Firebase services to store account and feedback information, and Firebase Analytics to understand how the site is used. If you submit feedback, we receive the name, email address, message, and submission time you provide. These services may process technical identifiers and usage information. We do not send file contents to Firebase Analytics.'
        }
    ];

    return (
        <>
            <SeoHead
                title="Privacy Policy - AnyFileForge"
                description="We process all files locally. Read our privacy-first commitment to your data security."
            />
            <SimplePage title="Privacy Policy" lastUpdated="January 2027" content={content} />
        </>
    );
}

export function TermsPage() {
    const content = [
        {
            heading: 'Acceptance of Terms',
            text: 'By using AnyFileForge, you agree to these terms. Some tools process files locally in your browser; selected server mode operations send the files needed for processing to our backend. You are responsible for the files you process and for complying with any copyright restrictions that apply to them.'
        },
        {
            heading: 'Fair Use',
            text: 'Offline browser-based tools are available for personal and professional use. Online/server processing and optional storage may require a paid plan. Automated scraping or abuse of infrastructure is prohibited.'
        },
        {
            heading: 'Disclaimer',
            text: 'The tools are provided "as-is". While we use industry-standard libraries, we are not liable for any data loss or corruption that may occur during local processing.'
        }
    ];

    return (
        <>
            <SeoHead
                title="Terms of Service - AnyFileForge"
                description="Usage terms for the AnyFileForge platform. Free for personal and professional use."
            />
            <SimplePage title="Terms of Service" lastUpdated="January 2027" content={content} />
        </>
    );
}

export function LicensePage() {
    const content = [
        {
            heading: 'MIT License',
            text: 'Copyright (c) 2026 AnyFileForge Contributors'
        },
        {
            heading: 'Permission',
            text: 'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.'
        },
        {
            heading: 'Conditions',
            text: 'The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.'
        },
        {
            heading: 'Disclaimer',
            text: 'The Software is provided "as is", without warranty of any kind, express or implied, including but not limited to the warranties of merchantability, fitness for a particular purpose and noninfringement.'
        }
    ];

    return (
        <>
            <SeoHead
                title="License - AnyFileForge"
                description="MIT License for the AnyFileForge project."
            />
            <SimplePage title="License" lastUpdated="February 2026" content={content} />
        </>
    );
}

export function SecurityPage() {
    const content = [
        {
            heading: 'Local-First by Design',
            text: 'AnyFileForge is built on a privacy-by-architecture model. In Offline mode, all file processing happens inside a WebAssembly (WASM) sandbox in your browser. Your files never travel over a network — they are processed entirely on your device.',
            list: [
                'No file uploads to any server in Offline mode.',
                'WebAssembly isolates processing from the rest of the browser.',
                'Output files exist only in browser memory until you download them.',
            ]
        },
        {
            heading: 'HTTPS & Transport Security',
            text: 'All connections to AnyFileForge are served exclusively over HTTPS with modern TLS. HTTP connections are automatically redirected. HSTS headers prevent downgrade attacks.',
        },
        {
            heading: 'Zero File Logging',
            text: 'Offline files stay on your device. Server Mode uploads files for processing; temporary uploads are deleted after the operation, with periodic cleanup for interrupted requests. AnyFileForge does not currently provide saved-file storage.',
        },
        {
            heading: 'Browser Storage Policy',
            text: 'Most file tools process files in browser memory and do not upload them in Offline mode. The Markdown viewer automatically saves its draft in localStorage, and the DOI citation tool caches fetched BibTeX there. Clear this site’s browser storage to remove those saved values. Firebase Authentication may also use browser storage to keep you signed in. Do not use the Markdown viewer for sensitive text on a shared device.',
        },
        {
            heading: 'Authentication Security',
            text: "User accounts are powered by Firebase Authentication, which provides industry-standard OAuth 2.0 flows for Google and GitHub login. Passwords are never stored by AnyFileForge — authentication is fully delegated to Firebase's secure infrastructure.",
        },
        {
            heading: 'Responsible Disclosure',
            text: 'Found a security vulnerability? Please email sumitboy2005@gmail.com with the subject "Security Disclosure". We will acknowledge your report within 48 hours and work to resolve confirmed issues promptly.',
        },
    ];

    return (
        <>
            <SeoHead
                title="Security - AnyFileForge"
                description="How AnyFileForge protects your files with local-first WASM processing, HTTPS, and zero file logging."
            />
            <SimplePage title="Security" lastUpdated="January 2027" content={content} />
        </>
    );
}

