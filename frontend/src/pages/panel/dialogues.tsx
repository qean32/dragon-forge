import { Icon } from '@/assets/icon';
import { listAll, dialogueService } from '@/service';
import { ManagementList } from './management-list';
import { useCallback, useState } from 'react';
import { Layout } from '@/component/main';
import { Button, StatBadge, PageHeader, ControlledSearch } from '@/component/ui';
import { useMutationRequest } from '@/lib/hook';
import { CardSkeleton, ConfirmModal, confirmVersionedDelete } from '@/component/widget';
import { toast_ } from '@/lib/func';
import type { Dialogue } from '@/model';
import { modeEnum } from '@/config';
import { useModal } from '@/store';
import { DialogueItem, RedactorDialogueModal } from '@/component/widget/page/panel/dialogues';

export default function Dialogues() {
    const { open } = useModal();

    const [rawSearch, setRawSearch] = useState('');
    const search = rawSearch.trim();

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
                onConflict: refetch,
            });
        },
        [open, updateItem, refetch, search],
    );

    const handleDelete = useCallback(
        (dialogue: Dialogue) => {
            open(ConfirmModal, {
                title: `Удалить диалог "${dialogue.details.title}"?`,
                variant: 'danger',
                onConfirm: () => confirmVersionedDelete({
                    data: { id: dialogue.id, revision: dialogue.revision },
                    fetch: dialogueService.remove,
                    callback: () => {
                        deleteItem(dialogue);
                        toast_('Диалог удалён');
                    },
                }, refetch),
            });
        },
        [open, deleteItem, refetch],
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
                    debounceMs={250}
                    placeholder="Поиск по названию"
                />
            </div>

            <ManagementList
                className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                items={dialogues}
                loading={loading}
                error={error}
                retry={refetch}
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
