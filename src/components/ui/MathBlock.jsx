import React, { useMemo } from 'react';
import katex from 'katex';

export function MathBlock({ math = '', errorColor = '#ef4444', renderError }) {
    const result = useMemo(() => {
        try {
            const html = katex.renderToString(String(math), {
                displayMode: true,
                throwOnError: true,
                errorColor,
            });
            return { html, error: null };
        } catch (error) {
            return { html: '', error };
        }
    }, [math, errorColor]);

    if (result.error) {
        if (renderError) return renderError(result.error);
        return <span style={{ color: errorColor }}>{result.error.message}</span>;
    }

    return <div dangerouslySetInnerHTML={{ __html: result.html }} />;
}

export default MathBlock;
