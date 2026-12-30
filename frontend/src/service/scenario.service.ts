import * as rpc from '../../bindings/dragonforge/pkg/service/scenarioservice';
import type { ScenarioDetails, ScenarioVersion, Scenario } from '@/model';
import type { ScenarioAction } from '@/model/scenario';
import { parseWailsError } from '@/lib/func/handler-request';

const messages: Record<string, string> = {
    Aborted: 'Сценарий изменён в другой сессии. Обновите данные.',
    AlreadyExists: 'Карточка уже прикреплена к главе.',
    NotFound: 'Сценарий, глава или карточка больше не существует.',
    FailedPrecondition: 'Файл главы отсутствует. Проверьте хранилище сервера.',
    DataLoss: 'Не удалось прочитать файл главы. Проверьте размер и кодировку UTF-8.',
    InvalidArgument: 'Проверьте название, порядок глав и размер текста.',
    Unavailable: 'Сервер или файловое хранилище недоступны. Повторите попытку.',
};

async function localized<T>(run: () => Promise<T>): Promise<T> {
    try {
        return await run();
    } catch (e) {
        const { code } = parseWailsError(e);
        if (Object.hasOwnProperty.call(messages, code)) throw new Error(code + ': ' + messages[code]);
        throw e;
    }
}

function update(v: ScenarioVersion, a: ScenarioAction): Promise<Scenario> {
    switch (a.type) {
        case 'details':
            return rpc.Update(v, a.details);
        case 'add':
            return rpc.CreateChapter(v, a.title);
        case 'rename':
            return rpc.UpdateChapter(v, a.id, a.title);
        case 'remove':
            return rpc.DeleteChapter(v, a.id);
        case 'reorder':
            return rpc.ReorderChapters(v, a.ids);
        case 'attach':
            return rpc.AttachCard(v, a.id, a.cardId);
        case 'detach':
            return rpc.DetachCard(v, a.id, a.cardId);
        case 'save':
            return rpc.SaveContent(v, a.id, a.markdown);
    }
}

export const scenarioService = {
    list: ({ skip, take, search }: { skip: number; take: number; search: string }) =>
        localized(() => rpc.GetList(skip, take, search)),
    get: (id: number) => localized(() => rpc.Get(id)),
    create: (details: ScenarioDetails) => localized(() => rpc.Create(details)),
    remove: ({ id, revision }: ScenarioVersion) => localized(() => rpc.Delete({ id, revision })),
    content: ({ id, revision }: ScenarioVersion, chapterId: number) =>
        localized(() => rpc.GetContent({ id, revision }, chapterId)),
    change: ({ id, revision }: ScenarioVersion, action: ScenarioAction) =>
        localized(() => update({ id, revision }, action)),
};
