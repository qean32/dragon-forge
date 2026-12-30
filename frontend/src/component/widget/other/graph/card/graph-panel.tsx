import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useClickOutside } from '@/lib/hook';
import { GraphIcon } from './graph-icon';

interface Props {
    title: string;
    onClose: () => void;
    children: ReactNode;
    picking: boolean;
    saving: boolean;
}

export function GraphPanel({ title, children, onClose, picking, saving }: Props) {
    const panel = useRef<HTMLElement>(null);
    useClickOutside(panel, onClose, !picking);

    useLayoutEffect(() => {
        const previous = document.activeElement;
        if (!(previous instanceof HTMLElement) || !previous.matches(':focus-visible')) return;
        const element = panel.current;
        element?.focus({ preventScroll: true });
        return () => {
            if (element?.contains(document.activeElement)) previous.focus({ preventScroll: true });
        };
    }, []);

    useEffect(() => {
        if (saving) return;
        function escape(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose();
        }
        document.addEventListener('keydown', escape);
        return () => document.removeEventListener('keydown', escape);
    }, [onClose, saving]);

    return (
        <aside
            tabIndex={-1}
            ref={panel}
            className="graph-panel"
            aria-labelledby="graph-panel-heading"
            aria-busy={saving}
        >
            <header>
                <h2 id="graph-panel-heading">{title}</h2>
                <button
                    type="button"
                    className="graph-square"
                    onClick={onClose}
                    disabled={saving}
                    aria-label="Закрыть панель"
                >
                    <GraphIcon name="close" />
                </button>
            </header>
            {children}
        </aside>
    );
}
