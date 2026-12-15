declare global {
  interface Window {
    MathJax?: {
      typesetPromise?: (elements?: HTMLElement[]) => Promise<void>;
      typesetClear?: (elements?: HTMLElement[]) => void;
    };
    JXG?: {
      JSXGraph?: {
        boards?: Record<string, unknown>;
        freeBoard?: (board: unknown) => void;
      };
    };
  }
}

let typesetTimer: number | null = null;
const pendingElements = new Set<HTMLElement>();

function flushMathJax(): void {
  const mj = window.MathJax;
  if (!mj || typeof mj.typesetPromise !== 'function') {
    typesetTimer = window.setTimeout(flushMathJax, 120);
    return;
  }
  const targets = Array.from(pendingElements).filter((el) => el.isConnected);
  pendingElements.clear();
  typesetTimer = null;
  if (targets.length === 0) return;

  try {
    mj.typesetPromise(targets).catch(() => {
      // Ignore transient MathJax cancellation errors during fast route transitions
    });
  } catch {
    // Fallback if MathJax isn't ready yet
  }
}

export function queueMathJax(element: HTMLElement | null): void {
  if (!element) return;
  pendingElements.add(element);
  if (typesetTimer === null) {
    typesetTimer = window.setTimeout(flushMathJax, 20);
  }
}

/**
 * Wraps each `.jxgbox.fig` element inside a responsive `.jxg-responsive-frame`
 * and scales it proportionally whenever the available container width is smaller
 * than the board's native pixel width.
 */
export function scaleJxgFigures(root: HTMLElement): () => void {
  const figures = Array.from(root.querySelectorAll<HTMLElement>('.sol-fig'));
  if (figures.length === 0) return () => {};

  const applyScale = () => {
    for (const fig of figures) {
      const box = fig.querySelector<HTMLElement>('.jxgbox.fig');
      if (!box) continue;

      let frame = box.parentElement;
      if (!frame || !frame.classList.contains('jxg-responsive-frame')) {
        frame = document.createElement('div');
        frame.className = 'jxg-responsive-frame';
        box.parentNode?.insertBefore(frame, box);
        frame.appendChild(box);
      }

      const nativeW = parseFloat(box.dataset.nativeWidth || box.style.width || '400') || 400;
      const nativeH = parseFloat(box.dataset.nativeHeight || box.style.height || '240') || 240;
      box.dataset.nativeWidth = String(nativeW);
      box.dataset.nativeHeight = String(nativeH);

      const available = Math.max(220, fig.clientWidth - 18);
      const scale = Math.min(1, available / nativeW);

      box.style.width = `${nativeW}px`;
      box.style.height = `${nativeH}px`;
      box.style.transform = scale < 1 ? `scale(${scale})` : 'none';

      frame.style.width = `${Math.floor(nativeW * scale)}px`;
      frame.style.height = `${Math.floor(nativeH * scale)}px`;
    }
  };

  applyScale();

  let ro: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => applyScale());
    ro.observe(root);
  } else {
    window.addEventListener('resize', applyScale);
  }

  return () => {
    if (ro) {
      ro.disconnect();
    } else {
      window.removeEventListener('resize', applyScale);
    }
  };
}

/**
 * Executes JSXGraph drawing scripts inside a container, ensuring each board is
 * initialized only once and rendered cleanly.
 */
export function runJxgScripts(container: HTMLElement, scripts: string[]): void {
  if (!scripts || scripts.length === 0) return;

  const boxes = Array.from(container.querySelectorAll<HTMLElement>('.jxgbox.fig'));
  const alreadyDrawn = boxes.every((b) => b.dataset.jxgDrawn === '1');
  if (alreadyDrawn && boxes.length > 0) return;

  for (const box of boxes) {
    if (box.id && window.JXG?.JSXGraph?.boards?.[box.id]) {
      try {
        window.JXG.JSXGraph.freeBoard?.(window.JXG.JSXGraph.boards[box.id]);
      } catch {
        // Ignore cleanup failure
      }
    }
    box.innerHTML = '';
    box.dataset.jxgDrawn = '1';
  }

  for (const code of scripts) {
    try {
      const fn = new Function(code);
      fn();
    } catch (err) {
      console.warn('Could not draw JSXGraph diagram:', err);
    }
  }
}
