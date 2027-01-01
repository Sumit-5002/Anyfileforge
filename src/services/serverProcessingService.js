const resolveDefaultServerUrl = () => {
    return import.meta.env.DEV ? 'http://localhost:5000' : 'https://anyfileforge.onrender.com';
};

const SERVER_URL = import.meta.env.VITE_SERVER_URL || resolveDefaultServerUrl();

const buildUrl = (path) => {
    if (!SERVER_URL) {
        throw new Error('Online processing is not configured. Set VITE_SERVER_URL to the public HTTPS backend URL.');
    }
    return `${SERVER_URL.replace(/\/$/, '')}${path}`;
};

/**
 * Internal helper to send multipart/form-data requests and receive a binary Blob response.
 */
const requestBinary = async (path, formData, timeoutMs) => {
    const response = await fetch(buildUrl(path), {
        method: 'POST',
        body: formData,
        signal: timeoutMs && AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : undefined
    });

    if (!response.ok) {
        let message = `Request failed (${response.status})`;
        try {
            const payload = await response.json();
            if (payload?.message || payload?.error) {
                message = payload.message || payload.error;
            }
        } catch {
            // Ignore JSON parse errors and keep default message.
        }
        throw new Error(message);
    }

    return response.blob();
};

/**
 * Internal helper to send JSON requests and receive a binary Blob response.
 */
const requestJsonBinary = async (path, payload) => {
    const response = await fetch(buildUrl(path), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload ?? {})
    });

    if (!response.ok) {
        let message = `Request failed (${response.status})`;
        try {
            const json = await response.json();
            if (json?.message || json?.error) message = json.message || json.error;
        } catch {
            // Ignore JSON parse errors and keep default message.
        }
        throw new Error(message);
    }

    return response.blob();
};

/**
 * Service to handle file processing operations on the remote server.
 */
const serverProcessingService = {
    baseUrl: SERVER_URL,

    /**
     * Checks server health.
     */
    async health() {
        const response = await fetch(buildUrl('/api/health'), { signal: AbortSignal.timeout ? AbortSignal.timeout(2000) : undefined });
        if (!response.ok) throw new Error('Server health check failed.');
        return response.json();
    },

    /**
     * Sends a keep-alive request to the server.
     */
    async keepAlive() {
        const url = buildUrl(`/api/health?ts=${Date.now()}`);
        const response = await fetch(url, {
            method: 'GET',
            cache: 'no-store',
            signal: AbortSignal.timeout ? AbortSignal.timeout(2000) : undefined
        });
        if (!response.ok) throw new Error('Server keep-alive failed.');
        return response.json();
    },

    /**
     * Merges multiple PDF files.
     * @param {File[]} files - Array of PDF files to merge.
     */
    async mergePDFs(files = []) {
        const formData = new FormData();
        files.forEach((file) => formData.append('files', file));
        return requestBinary('/api/pdf/merge', formData);
    },

    /**
     * Compresses a PDF file.
     * @param {File} file - PDF file to compress.
     */
    async compressPDF(file) {
        const formData = new FormData();
        formData.append('file', file);
        return requestBinary('/api/pdf/compress', formData);
    },

    /**
     * Extracts text using server OCR/text-layer route.
     * @param {File} file - PDF file.
     */
    async ocrPDF(file, { language = 'eng' } = {}) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('language', language);
        return requestBinary('/api/pdf/ocr', formData, 6 * 60 * 1000);
    },

    /**
     * Protects (encrypts) a PDF with a password.
     * @param {File} file - PDF to encrypt.
     * @param {string} password - User password.
     */
    async protectPDF(file, password) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('password', String(password ?? ''));
        return requestBinary('/api/pdf/protect', formData);
    },

    /**
     * Adds text to a PDF (basic edit).
     * @param {File} file - Input PDF.
     * @param {Object} options - { text, page, x, y, size }.
     */
    async editPDF(file, { text, page = 1, x = 48, y = 760, size = 18 } = {}) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('text', String(text ?? ''));
        formData.append('page', String(page));
        formData.append('x', String(x));
        formData.append('y', String(y));
        formData.append('size', String(size));
        return requestBinary('/api/pdf/edit', formData);
    },

    /**
     * Attempts to convert a PDF to an archival-friendly rewrite (PDF/A-like placeholder).
     * @param {File} file - Input PDF.
     */
    async convertToPdfA(file) {
        const formData = new FormData();
        formData.append('file', file);
        return requestBinary('/api/pdf/pdfa', formData);
    },

    /**
     * Splits a PDF file into specific pages.
     * @param {File} file - PDF file to split.
     * @param {string} pages - Page range string (e.g., "1-3, 5").
     */
    async splitPDF(file, pages) {
        const formData = new FormData();
        formData.append('file', file);
        if (pages) formData.append('pages', pages);
        return requestBinary('/api/pdf/split', formData);
    },

    /**
     * Converts an image to a different format.
     * @param {File} file - Image file to convert.
     * @param {Object} options - Conversion options { format, quality }.
     */
    async convertImage(file, { format = 'png', quality } = {}) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('format', format);
        if (quality) formData.append('quality', String(quality));
        return requestBinary('/api/image/convert', formData);
    },

    /**
     * Compresses an image.
     * @param {File} file - Image file to compress.
     * @param {Object} options - Compression options { quality, format }.
     */
    async compressImage(file, { quality = 80, format = 'jpeg' } = {}) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('quality', String(quality));
        formData.append('format', format);
        return requestBinary('/api/image/compress', formData);
    },

    /**
     * Resizes an image.
     * @param {File} file - Image file to resize.
     * @param {Object} options - Resize options { width, height, format }.
     */
    async resizeImage(file, { width, height, format = 'jpeg' } = {}) {
        const formData = new FormData();
        formData.append('file', file);
        if (width) formData.append('width', String(width));
        if (height) formData.append('height', String(height));
        formData.append('format', format);
        return requestBinary('/api/image/resize', formData);
    },

    /**
     * Crops an image.
     * @param {File} file - Image file to crop.
     * @param {Object} options - Crop options { x, y, width, height, format }.
     */
    async cropImage(file, { x, y, width, height, format = 'jpeg' } = {}) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('left', String(x ?? 0));
        formData.append('top', String(y ?? 0));
        formData.append('width', String(width));
        formData.append('height', String(height));
        formData.append('format', format);
        return requestBinary('/api/image/crop', formData);
    },

    /**
     * Converts a webpage URL to an image (server-side screenshot).
     * @param {string} url - Webpage URL.
     * @param {Object} options - { format } where format is 'jpeg' | 'png' (svg not supported yet).
     */
    async htmlToImage(url, { format = 'jpeg' } = {}) {
        return requestJsonBinary('/api/image/html-to-image', { url, format });
    },

    /**
     * Tests a regular expression on a string via the server to prevent ReDoS.
     * @param {string} pattern - Regex pattern.
     * @param {string} testString - String to test against.
     * @param {string} flags - Regex flags.
     */
    async testRegex(pattern, testString, flags, replace = '') {
        const response = await fetch(buildUrl('/api/engineer/regex-test'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // Render's free backend can need about a minute to wake after idle.
            signal: AbortSignal.timeout ? AbortSignal.timeout(75_000) : undefined,
            body: JSON.stringify({ pattern, testString, flags, replace })
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Regex test failed');
        }
        return response.json();
    }
};

export default serverProcessingService;
