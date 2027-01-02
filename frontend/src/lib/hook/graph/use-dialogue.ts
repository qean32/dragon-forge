import { useCallback } from 'react';
import type { DialogueGraph, Point } from '@/model';
import { dialogueService } from '@/service';
import { useVersionedMutation } from '../use-mutation-request';

export function useDialogue(initial: DialogueGraph) {
    const { value: graph, save, deleteItem, busy, conflict } = useVersionedMutation(
        initial,
        dialogueService.save,
        dialogueService.remove,
    );
    const move = useCallback((id: number, position: Point) => {
        void save({ type: 'move', id, position });
    }, [save]);

    return { graph, save, move, remove: deleteItem, busy, conflict };
}
