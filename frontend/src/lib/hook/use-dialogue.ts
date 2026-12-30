import { useCallback, useRef, useState } from 'react';
import { handleRequest, type ParsedError } from '@/lib/func';
import type { DialogueGraph, Editor, SaveAction } from '@/model/dialogue';
import type { Point } from '@/model/card-graph';
import { dialogueService } from '@/service/dialogue.service';

export function useDialogue(initial: DialogueGraph) {
    const [graph, setGraph] = useState(initial);
    const [editor, setEditor] = useState<Editor | null>(null);
    const [busy, setBusy] = useState(false);
    const [conflict, setConflict] = useState(false);
    const pending = useRef(false);
    const [error, setError] = useState('');
    const open = useCallback((value: Editor) => {
        if (!pending.current) {
            setError('');
            setEditor(value);
        }
    }, []);
    const close = useCallback(() => {
        if (!pending.current) setEditor(null);
    }, []);
    const onError = useCallback((reason: ParsedError) => {
        setError(reason.message);
        if (reason.code === 'Aborted' || reason.code === 'NotFound') setConflict(true);
    }, []);
    const save = useCallback<SaveAction>(
        async (action) => {
            if (pending.current || conflict) return;
            pending.current = true;
            setBusy(true);
            try {
                await handleRequest({
                    data: action,
                    fetch: (a) => dialogueService.save(graph, a),
                    callback: (result) => {
                        setGraph(result);
                        if (action.type !== 'move') setEditor(null);
                    },
                    errcallback: onError,
                });
            } finally {
                pending.current = false;
                setBusy(false);
            }
        },
        [graph, conflict, onError],
    );
    const move = useCallback(
        (id: number, position: Point) => {
            void save({ type: 'move', id, position });
        },
        [save],
    );
    return { graph, error, onError, editor, busy, conflict, open, close, save, move };
}
