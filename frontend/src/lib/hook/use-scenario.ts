import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { handleRequest, type ParsedError, setDraft } from '@/lib/func';
import { scenarioService } from '@/service';
import type { Scenario, ScenarioModal, ApplyScenario } from '@/model';

export function useScenario(initial: Scenario, initialId: number) {
    const navigate = useNavigate();
    const [scenario, setScenario] = useState(initial);

    useEffect(() => {
        if (initial && initial.id) setScenario(initial);
    }, [initial]);
    const [active, select] = useState(initialId);
    const chapters = scenario.chapters ?? [];
    const chapter = chapters.find((c) => c.id === active) ?? chapters[0];
    const [modal, setModal] = useState<ScenarioModal | null>(null);
    const [busy, setBusy] = useState(false);
    const pending = useRef(false);
    const [error, setError] = useState('');
    const [conflict, setConflict] = useState(false);
    const open = useCallback((dialog: ScenarioModal | null) => {
        if (!pending.current) {
            setError('');
            setModal(dialog);
        }
    }, []);
    const fail = useCallback((e: ParsedError) => {
        setError(e.message);
        if (e.code === 'Aborted' || e.code === 'NotFound') setConflict(true);
    }, []);
    const apply = useCallback<ApplyScenario>(
        async (action) => {
            if (pending.current || conflict) return false;
            pending.current = true;
            setBusy(true);
            setError('');
            try {
                const next = await handleRequest({
                    data: action,
                    fetch: (a) => scenarioService.change(scenario, a),
                    errcallback: fail,
                });
                if (!next) return false;
                setScenario(next);
                if (action.type === 'add') select(next.chapters?.[next.chapterCount - 1]?.id ?? 0);
                if (action.type === 'remove') {
                    setDraft(action.id);
                    const index = scenario.chapters?.findIndex((c) => c.id === action.id) ?? 0;
                    select(next.chapters?.[Math.min(index, next.chapterCount - 1)]?.id ?? 0);
                }
                if (action.type === 'save') setDraft(action.id);
                setModal(null);
                return true;
            } finally {
                pending.current = false;
                setBusy(false);
            }
        },
        [scenario, conflict, fail],
    );
    async function remove() {
        if (pending.current || conflict) return;
        pending.current = true;
        setBusy(true);
        try {
            await handleRequest({
                data: scenario,
                fetch: scenarioService.remove,
                errcallback: fail,
                callback: () => {
                    scenario.chapters?.forEach((ch) => setDraft(ch.id));
                    navigate('/scenarios', { replace: true });
                },
            });
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }
    return { scenario, chapters, chapter, select, open, modal, busy, apply, error, conflict, fail, remove };
}
