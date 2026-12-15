import { useEffect, useRef } from 'react';
import { queueMathJax, runJxgScripts, scaleJxgFigures } from '../utils/mathEngine';

interface MathHtmlBlockProps {
  html: string;
  scripts?: string[];
  active?: boolean;
  className?: string;
}

export function MathHtmlBlock({
  html,
  scripts = [],
  active = true,
  className = '',
}: MathHtmlBlockProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const injectedHtmlRef = useRef<string>('');

  // Inject HTML imperatively only when `html` actually changes so React re-renders
  // never destroy already-typeset MathJax or drawn JSXGraph SVGs.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (injectedHtmlRef.current !== html) {
      el.innerHTML = html;
      injectedHtmlRef.current = html;
    }
  }, [html]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !active) return;

    queueMathJax(el);

    let cleanupScale: (() => void) | undefined;
    if (scripts.length > 0) {
      // Wait a tick for vendor scripts if still initializing, then draw & scale
      const timer = window.setTimeout(() => {
        if (!el.isConnected) return;
        runJxgScripts(el, scripts);
        cleanupScale = scaleJxgFigures(el);
      }, 15);
      return () => {
        window.clearTimeout(timer);
        if (cleanupScale) cleanupScale();
      };
    }

    return () => {
      if (cleanupScale) cleanupScale();
    };
  }, [html, scripts, active]);

  return <div ref={containerRef} className={className} />;
}
