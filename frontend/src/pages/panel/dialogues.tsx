import { Icon } from '@/assets/icon';
import { listAll } from '@/service/base.service';
import { ManagementList } from './management-list';
import { useCallback, useMemo } from 'react';
import { Layout } from '@/component/core';
import { Button, DialogueCard, StatBadge, PageHeader, ControlledSearch } from '@/component/ui';
import { useMutationRequest, useDebounce } from '@/lib/hook';
import { ConfirmModal } from '@/component/widget';
import { handleRequest, toast_ } from '@/lib/func';
import type { DialogueDetails } from '@/model';
import { modeEnum } from '@/config';
import { useDialogueStore, useModal } from '@/store';
import { dialogueService } from '@/service';
import { RedactorDialogueModal } from '@/component/widget/modal/redactor/redactor-dialogue';
import { DialogueLoading } from '@/component/widget/skeleton/loading/dialogue-loading';
import * as React from 'react';

export const Dialogues = () => {
    const { open, close } = useModal();
    const refetch = useDialogueStore((state) => state.refetch);

    const [rawSearch, setRawSearch] = React.useState('');
    const search = useDebounce(rawSearch.trim(), 250);

    const {
        items: dialogues,
        loading,
        error,
        actions: { refetch: retry, deleteItem, pushItem, updateItem },
    } = useMutationRequest(() => listAll((p) => dialogueService.list({ ...p, search })));

    const totalNodes = useMemo(
        () => dialogues.reduce((acc, d) => acc + (d.nodeCount ?? 0), 0),
        [dialogues],
    );

    const handleCreate = useCallback(() => {
        open(RedactorDialogueModal, {
            mode: modeEnum.create,
            onSuccess: pushItem,
        });
    }, [open, pushItem]);

    const handleUpdate = useCallback(
        (dialogue: DialogueDetails) => {
            open(RedactorDialogueModal, {
                dialogueId: dialogue.id,
                mode: modeEnum.update,
                onSuccess: updateItem,
            });
        },
        [open, updateItem],
    );

    const handleDelete = useCallback(
        (dialogue: DialogueDetails) => {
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
                    refetch();
                },
            });
        },
        [open, close, deleteItem, refetch],
    );

    return (
        <Layout
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: 'Диалоги', href: '/dialogues' },
            ]}
        >
            <PageHeader
                icon="chat"
                title="Диалоги"
                description="Управление диалогами: создание, редактирование и удаление."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button icon={<Icon name="plus" />} onClick={handleCreate}>
                            Добавить диалог
                        </Button>
                        <StatBadge label="Диалогов" value={dialogues.length} />
                        <StatBadge label="Реплик" value={totalNodes} />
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
                retry={retry}
                Loading={DialogueLoading}
                emptyMessage={
                    search ? 'По запросу «' + search + '» ничего не найдено' : undefined
                }
            >
                {(dialogue) => (
                    <DialogueCard
                        dialogue={dialogue}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                    />
                )}
            </ManagementList>
        </Layout>
    );
};
