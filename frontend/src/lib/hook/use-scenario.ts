import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { setDraft } from '@/lib/func';
import type { Scenario, ApplyScenario } from '@/model';
import { scenarioService } from '@/service';
import { useVersionedMutation } from './use-mutation-request';

export function useScenario(initial: Scenario) {
    const [params, setParams] = useSearchParams();
    const { value: scenario, save, deleteItem, ...status } = useVersionedMutation(
        initial,
        scenarioService.change,
        scenarioService.remove,
    );
    const chapters = scenario.chapters ?? [];
    const activeId = Number(params.get('chapter'));
    const chapter = chapters.find((item) => item.id === activeId) ?? chapters[0];

    const select = useCallback((id?: number) => {
        setParams((previous) => {
            const next = new URLSearchParams(previous);
            if (id) next.set('chapter', String(id));
            else next.delete('chapter');
            return next;
        }, { replace: true });
    }, [setParams]);

    const apply = useCallback<ApplyScenario>((action) =>
        save(action, (next) => {
            if (action.type === 'add') {
                select(next.chapters?.[next.chapterCount - 1]?.id);
            }
            if (action.type === 'remove') {
                setDraft(action.id);
                const index = chapters.findIndex((item) => item.id === action.id);
                select(next.chapters?.[index]?.id ?? next.chapters?.[index - 1]?.id);
            }
            if (action.type === 'save') setDraft(action.id);
        }), [save, chapters, select]);

    const remove = useCallback(async () => {
        if (!(await deleteItem())) return false;
        chapters.forEach(({ id }) => setDraft(id));
        return true;
    }, [deleteItem, chapters]);

    return { scenario, chapters, chapter, select, apply, remove, ...status };
}
