import { useCallback, useState } from 'react';
import { handleRequest, toast_ } from '@/lib/func';
import { expandGraph, relationError } from '@/lib/func/card-graph';
import type { Card } from '@/model';
import type { Graph, GraphMode, Point } from '@/model/card-graph';
import { cardService } from '@/service';
import { useGetRequest } from './use-get-request';

const explore: GraphMode = { kind: 'explore' };

export function useCardGraph(root: Card) {
    const [nodes, setNodes] = useState<Graph>(() => expandGraph(new Map(), root));
    const [focus, setFocus] = useState(root.id);
    const [details, setDetails] = useState(false);
    const [mode, setMode] = useState<GraphMode>(explore);
    const selected = nodes.get(focus)!;

    const { error, refetch } = useGetRequest({
        fetch: cardService.get,
        params: focus,
        enabled: !selected.expanded,
        onSuccess: (card) => setNodes((previous) => expandGraph(previous, card)),
    });

    const move = useCallback((id: number, position: Point) => {
        setNodes((previous) => {
            const node = previous.get(id);
            if (!node) return previous;
            return new Map(previous).set(id, { ...node, position });
        });
    }, []);

    const close = useCallback(() => {
        setDetails(false);
        setMode(explore);
    }, []);

    function connect() {
        setDetails(false);
        setMode({ kind: 'connect', source: focus });
    }

    const select = useCallback((id: number) => {
        setFocus(id);
        setDetails(true);
    }, []);

    const link = useCallback(
        (id: number) => {
            if (mode.kind !== 'connect') return;
            const { source } = mode;
            const issue = relationError(nodes, source, id);
            if (issue) {
                toast_(issue);
                return;
            }
            setMode({ kind: 'saving', source, target: id });
            void handleRequest({
                data: { source, target: id },
                fetch: ({ source, target }) => cardService.addRelation(source, target),
                callback: (card) => {
                    setNodes((previous) => expandGraph(previous, card));
                    close();
                    toast_('Связь добавлена');
                },
                errcallback: () => setMode(mode),
            });
        },
        [mode, nodes, close],
    );

    return {
        nodes,
        focus,
        selected,
        details,
        mode,
        error,
        refetch,
        move,
        choose: mode.kind === 'explore' ? select : link,
        connect,
        close,
    };
}
