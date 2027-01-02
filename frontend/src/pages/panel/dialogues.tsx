import { Icon } from '@/assets/icon';
import { listAll, dialogueService } from '@/service';
import { ManagementList } from './management-list';
import { useCallback, useState } from 'react';
import { Layout } from '@/component/main';
import { Button, StatBadge, PageHeader, ControlledSearch } from '@/component/ui';
import { useMutationRequest, useDebounce } from '@/lib/hook';
import { CardSkeleton, ConfirmModal } from '@/component/widget';
import { handleRequest, toast_ } from '@/lib/func';
import type { Dialogue } from '@/model';
import { modeEnum } from '@/config';
import { useModal } from '@/store';
import { RedactorDialogueModal } from '@/component/widget/page/panel/dialogues/modal';
import { DialogueItem } from '@/component/widget/page/panel/dialogues/dialogue-item';
// В проекте нет отдельного индикатора загрузки диалогов.
// import { DialogueLoading } from '@/component/widget/skeleton/loading/dialogue-loading';

export default function Dialogues() {
    const { open, close } = useModal();
    // useDialogueStore отсутствует. Список обновляет useMutationRequest.
    // const refetch = useDialogueStore((state) => state.refetch);

    const [rawSearch, setRawSearch] = useState('');
    const search = useDebounce(rawSearch.trim(), 250);

    const {
        items: dialogues,
        loading,
        error,
        actions: { refetch, deleteItem, pushItem, updateItem },
    } = useMutationRequest(
        (query) => listAll((p) => dialogueService.list({ ...p, search: query })),
        search,
    );

    const handleCreate = useCallback(() => {
        open(RedactorDialogueModal, {
            mode: modeEnum.create,
            onSuccess: search ? refetch : pushItem,
        });
    }, [open, pushItem, refetch, search]);

    const handleUpdate = useCallback(
        (dialogue: Dialogue) => {
            open(RedactorDialogueModal, {
                dialogueId: dialogue.id,
                mode: modeEnum.update,
                onSuccess: search ? refetch : updateItem,
            });
        },
        [open, updateItem, refetch, search],
    );

    const handleDelete = useCallback(
        (dialogue: Dialogue) => {
            open(ConfirmModal, {
                title: `Удалить диалог "${dialogue.details.title}"?`,
                variant: 'danger',
                onConfirm: async () => {
                    await handleRequest({
                        data: { id: dialogue.id, revision: dialogue.revision },
                        fetch: (d) => dialogueService.remove(d),
                        callback: () => {
                            deleteItem(dialogue);
                            toast_('Диалог удалён');
                        },
                    });
                    close();
                },
            });
        },
        [open, close, deleteItem],
    );

    return (
        <Layout
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: 'Диалоги', href: '/dialogues' },
            ]}
        >
            <PageHeader
                title="Диалоги"
                description="Управление диалогами: создание, редактирование и удаление."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button icon={<Icon name="plus" />} onClick={handleCreate}>
                            Добавить диалог
                        </Button>
                        <StatBadge label="Диалогов" value={dialogues.length} />
                    </div>
                }
            />

            <div className="mt-4">
                <ControlledSearch
                    value={rawSearch}
                    setValue={setRawSearch}
                    placeholder="Поиск по названию"
                />
            </div>

            <ManagementList
                className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                items={dialogues}
                loading={loading}
                error={error}
                retry={refetch}
                // Loading={DialogueLoading} — компонент отсутствует, используем общий скелетон.
                Loading={CardSkeleton}
                emptyMessage={
                    search ? 'По запросу «' + search + '» ничего не найдено' : undefined
                }
            >
                {(dialogue) => (
                    <DialogueItem
                        dialogue={dialogue}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                    />
                )}
            </ManagementList>
        </Layout>
    );
}
