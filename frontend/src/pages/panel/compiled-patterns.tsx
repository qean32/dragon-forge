import { Icon } from '@/assets/icon';
import { listAll, compiledPatternService } from '@/service';
import { ManagementList } from './management-list';
import { useCallback } from 'react';
import { Layout } from '@/component/main';
import { Button, StatBadge, PageHeader } from '@/component/ui';
import { useMutationRequest } from '@/lib/hook';
import { CompiledPatternLoading, ConfirmModal } from '@/component/widget';
import {
    CompiledPatternItem,
    RedactorCompiledPatternModal,
} from '@/component/widget/page/panel/compiled-patterns';
import { handleMutation, toast_ } from '@/lib/func';
import type { ComplitedAttributePattern } from '@/model';
import { modeEnum } from '@/config';
import { useAttributeStore, useModal, useUserStore } from '@/store';

export const CompiledPatterns = () => {
    const { open } = useModal();
    const signedIn = useUserStore((state) => !!state.user);
    const refetch = useAttributeStore((state) => state.refetch);

    const {
        items: patterns,
        loading,
        error,
        actions: { refetch: retry, deleteItem, pushItem, updateItem },
    } = useMutationRequest(() => listAll(compiledPatternService.list));

    const handleCreate = useCallback(() => {
        open(RedactorCompiledPatternModal, {
            mode: modeEnum.create,
            onSuccess: pushItem,
        });
    }, [open, pushItem]);

    const handleUpdate = useCallback(
        (pattern: ComplitedAttributePattern) => {
            open(RedactorCompiledPatternModal, {
                compiledPatternId: pattern.id,
                mode: modeEnum.update,
                onSuccess: updateItem,
            });
        },
        [open, updateItem],
    );

    const handleDelete = useCallback(
        (pattern: ComplitedAttributePattern) => {
            open(ConfirmModal, {
                title: `Удалить заполненный набор #${pattern.id}?`,
                variant: 'danger',
                onConfirm: () => handleMutation({
                    data: { id: pattern.id },
                    fetch: (d) => compiledPatternService.delete(d.id),
                    callback: () => {
                        deleteItem(pattern);
                        toast_('Заполненный набор удалён');
                        refetch();
                    },
                }),
            });
        },
        [open, deleteItem, refetch],
    );

    return (
        <Layout
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: 'Заполненные наборы', href: '/complited' },
            ]}
        >
            <PageHeader
                title="Заполненные наборы"
                description={signedIn
                    ? "Управление заполненными наборами атрибутов: создание, редактирование и удаление."
                    : "Войдите, чтобы создавать и изменять заполненные наборы атрибутов."}
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        {signedIn && (
                            <Button icon={<Icon name="plus" />} onClick={handleCreate}>
                                Добавить набор
                            </Button>
                        )}
                        <StatBadge label="Наборов" value={patterns.length} />
                    </div>
                }
            />

            <ManagementList
                className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                items={patterns}
                loading={loading}
                error={error}
                retry={retry}
                Loading={CompiledPatternLoading}
            >
                {(pattern) => (
                    <CompiledPatternItem
                        pattern={pattern}
                        onUpdate={signedIn ? handleUpdate : undefined}
                        onDelete={signedIn ? handleDelete : undefined}
                    />
                )}
            </ManagementList>
        </Layout>
    );
};
