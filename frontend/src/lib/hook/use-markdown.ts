import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { getDraft, setDraft } from '@/lib/func/scenario-drafts';
import { formatMarkdown, reviewDraft, type Format } from '@/lib/func/scenario';
import type { ApplyScenario } from '@/model/scenario';

export interface MarkdownProps {
    id: number;
    initial: string;
    apply: ApplyScenario;
    disabled: boolean;
    setCardsVisible: (visible: boolean) => void;
}

export function useMarkdown({ id, initial, apply, disabled, setCardsVisible }: MarkdownProps) {
    const area = useRef<HTMLTextAreaElement>(null);
    const [base, setBase] = useState(initial);
    const [draft] = useState(() => reviewDraft(getDraft(id), initial));
    const [text, setText] = useState(draft.text);
    const [comparing, setComparing] = useState(draft.conflict);
    const [mode, setMode] = useState<'write' | 'split' | 'view'>(initial ? 'view' : 'write');
    const [saving, setSaving] = useState(false);
    const dirty = text !== base;
    const preview = useDeferredValue(text);
    const words = useMemo(() => (preview.trim() ? preview.trim().split(/\s+/).length : 0), [preview]);
    useEffect(() => {
        if (!dirty) setDraft(id);
    }, [dirty, id]);
    useEffect(() => {
        if (mode !== 'split') return;
        const narrow = window.matchMedia('(max-width:1120px)');
        function checkWidth() {
            if (narrow.matches) setCardsVisible(false);
        }
        checkWidth();
        narrow.addEventListener('change', checkWidth);
        return () => narrow.removeEventListener('change', checkWidth);
    }, [mode, setCardsVisible]);

    function change(value: string) {
        setText(value);
        setDraft(id, value === base ? undefined : { base, text: value });
    }
    async function save() {
        if (!dirty || saving || disabled || comparing) return;
        setSaving(true);
        try {
            if (await apply({ type: 'save', id, markdown: text })) setBase(text);
        } finally {
            setSaving(false);
        }
    }
    function shortcut(e: KeyboardEvent) {
        if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 's' || e.code === 'KeyS')) {
            e.preventDefault();
            void save();
        }
    }
    function format(kind: Format) {
        const el = area.current;
        if (!el) return;
        const next = formatMarkdown(text, el.selectionStart, el.selectionEnd, kind);
        change(next.text);
        el.focus();
        requestAnimationFrame(() => el.setSelectionRange(next.start, next.end));
    }

    return {
        area,
        base,
        text,
        comparing,
        setComparing,
        mode,
        setMode,
        saving,
        preview,
        dirty,
        change,
        save,
        shortcut,
        format,
        words,
    };
}
