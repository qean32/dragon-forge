import * as rpc from '../../bindings/dragonforge/pkg/service/dialogueservice';
import type { DialogueDetails, DialogueVersion } from '@/model';
import type { DialogueAction, DialogueGraph } from '@/model/dialogue';
import { toGraph } from '@/lib/func/dialogue';
import { parseWailsError } from '@/lib/func/handler-request';

const messages: Record<string, string> = {
    Aborted: 'Диалог уже изменён. Обновите граф перед новой правкой.',
    InvalidArgument: 'Проверьте поля реплики и варианты ответа',
    AlreadyExists: 'Такой вариант ответа уже есть',
    NotFound: 'Диалог, реплика или переход больше не существует',
};

async function localized<T>(run: () => Promise<T>): Promise<T> {
    try {
        return await run();
    } catch (error) {
        const { code } = parseWailsError(error);
        if (messages[code]) throw new Error(code + ': ' + messages[code]);
        throw error;
    }
}

function mutate(v: DialogueVersion, a: DialogueAction) {
    switch (a.type) {
        case 'details':
            return rpc.Update(v, a.details);
        case 'create':
            return rpc.CreateNode(v, a.node, a.parentId, a.label, a.start);
        case 'edit':
            return rpc.UpdateNode(v, a.node, a.start);
        case 'removeNode':
            return rpc.DeleteNode(v, a.id);
        case 'move':
            return rpc.MoveNode(v, a.id, a.position.x, a.position.y);
        case 'edge':
            return a.edge.id ? rpc.UpdateEdge(v, a.edge) : rpc.CreateEdge(v, a.edge);
        case 'removeEdge':
            return rpc.DeleteEdge(v, a.id);
    }
}

export const dialogueService = {
    list: ({ skip, take, search }: { skip: number; take: number; search: string }) =>
        localized(() => rpc.GetList(skip, take, search)),
    get: async (id: number): Promise<DialogueGraph> => toGraph(await localized(() => rpc.Get(id))),
    create: (details: DialogueDetails) => localized(() => rpc.Create(details)),
    remove: ({ id, revision }: DialogueVersion) => localized(() => rpc.Delete({ id, revision })),
    save: async ({ id, revision }: DialogueVersion, action: DialogueAction): Promise<DialogueGraph> =>
        toGraph(await localized(() => mutate({ id, revision }, action))),
};
