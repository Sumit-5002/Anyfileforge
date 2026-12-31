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
            text: 'We use Google AdSense to display ads. Google and its advertising partners may use cookies or similar technologies to store or access information on your device, measure ad performance, and, where permitted by your settings and local requirements, personalize ads based on your visits to this and other websites. Google may also process information such as your IP address and browser or device identifiers. You can manage ad personalization in Google Ads Settings and control cookies through your browser settings. Learn more in Google’s Privacy Policy: https://policies.google.com/privacy.'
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
            <SimplePage title="Privacy Policy" lastUpdated="February 2026" content={content} />
        </>
    );
}

export function TermsPage() {
    const content = [
        {
            heading: 'Acceptance of Terms',
            text: 'By using AnyFileForge, you agree to these terms. Since we process everything locally, you are responsible for the files you process and any copyright restrictions associated with them.'
        },
        {
            heading: 'Fair Use',
            text: 'Offline serverless tools are free for personal and professional use. Online/server processing and optional storage are paid features. Automated scraping or abuse of infrastructure is prohibited.'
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
            <SimplePage title="Terms of Service" lastUpdated="February 2026" content={content} />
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
            text: 'AnyFileForge uses localStorage only for user preferences (theme, processing mode) and session tokens. File data is never written to localStorage, sessionStorage, or IndexedDB. Output files live in memory only.',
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
            <SimplePage title="Security" lastUpdated="April 2026" content={content} />
        </>
    );
}

