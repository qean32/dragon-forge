import { Icon } from '@/assets/icon';
import { listAll } from '@/service/base.service';
import { ManagementList } from './management-list';
import { useCallback, useMemo } from 'react';
import { Layout } from '@/component/core';
import { Button, AttributePatternCard, StatBadge, PageHeader } from '@/component/ui';
import { useMutationRequest } from '@/lib/hook';
import { ConfirmModal } from '@/component/widget';
import { handleRequest, toast_ } from '@/lib/func';
import type { Attribute, AttributePattern } from '@/model';
import { modeEnum } from '@/config';
import { useAttributeStore, useModal } from '@/store';
import { attributePatternService, attributeService } from '@/service';
import { RedactorAttributePatternModal } from '@/component/widget/modal/redactor/redactor-attribute-pattern';
import { RedactorAttributeModal } from '@/component/widget/modal/redactor/redactor-attribute';
import { AttributePatternLoading } from '@/component/widget/skeleton/loading/attribute-pattern-loading';

export const AttributePatterns = () => {
    const { open, close } = useModal();
    const refetch = useAttributeStore((state) => state.refetch);

    const {
        items: patterns,
        loading,
        error,
        actions: { refetch: retry, deleteItem, pushItem, updateItem },
    } = useMutationRequest(() => listAll(attributePatternService.list));

    const totalAttributes = useMemo(
        () => patterns.reduce((acc, k) => acc + (k.attributes?.length ?? 0), 0),
        [patterns],
    );

    const handleCreate = useCallback(() => {
        open(RedactorAttributePatternModal, {
            mode: modeEnum.create,
            onSuccess: pushItem,
        });
    }, [open, pushItem]);

    const handleUpdate = useCallback(
        (pattern: AttributePattern) => {
            open(RedactorAttributePatternModal, {
                attributePatternId: pattern.id,
                mode: modeEnum.update,
                onSuccess: updateItem,
            });
        },
        [open, updateItem],
    );

    const handleDelete = useCallback(
        (pattern: AttributePattern) => {
            open(ConfirmModal, {
                title: `Удалить набор "${pattern.name}"?`,
                variant: 'danger',
                onConfirm: async () => {
                    await handleRequest({
                        data: { id: pattern.id },
                        fetch: (d) => attributePatternService.delete(d.id),
                        callback: () => {
                            deleteItem(pattern);
                            toast_('Набор атрибутов удалён');
                        },
                    });
                    close();
                    refetch();
                },
            });
        },
        [open, close, deleteItem, refetch],
    );

    const handleCreateStat = useCallback(() => {
        open(RedactorAttributeModal, {
            mode: modeEnum.create,
        });
    }, [open]);

    const handleDeleteStat = useCallback(
        (pattern: AttributePattern, attribute: Attribute) => {
            open(ConfirmModal, {
                title: `Удалить атрибут "${attribute.name}" из набора "${pattern.name}"?`,
                variant: 'danger',
                onConfirm: async () => {
                    await handleRequest({
                        data: { id: attribute.id },
                        fetch: (d) => attributeService.delete(d.id),
                        callback: () => {
                            updateItem({
                                ...pattern,
                                attributes: pattern.attributes?.filter((s) => s.id !== attribute.id) ?? [],
                            });
                            toast_('Атрибут удалён');
                        },
                    });
                    close();
                    refetch();
                },
            });
        },
        [open, close, updateItem, refetch],
    );

    const handleUpdateStat = useCallback(
        (pattern: AttributePattern, attribute: Attribute) => {
            open(RedactorAttributeModal, {
                mode: modeEnum.update,
                statId: attribute.id,
                onSuccess: (updated: Attribute) => {
                    updateItem({
                        ...pattern,
                        attributes: pattern.attributes?.map((s) => (s.id === updated.id ? updated : s)) ?? [],
                    });
                },
            });
        },
        [open, updateItem],
    );

    return (
        <Layout
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: 'Наборы атрибутов', href: '/stats' },
            ]}
        >
            <PageHeader
                icon="stats"
                title="Наборы атрибутов"
                description="Управление наборами атрибутов: создание, редактирование и удаление."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button icon={<Icon name="plus" />} onClick={handleCreate}>
                            Добавить набор
                        </Button>
                        <Button variant="ghost" onClick={handleCreateStat}>
                            Создать атрибут
                        </Button>
                        <StatBadge label="Наборов" value={patterns.length} />
                        <StatBadge label="Атрибутов" value={totalAttributes} />
                    </div>
                }
            />

            <ManagementList
                className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                items={patterns}
                loading={loading}
                error={error}
                retry={retry}
                Loading={AttributePatternLoading}
            >
                {(pattern) => (
                    <AttributePatternCard
                        pattern={pattern}
                        onUpdateStat={handleUpdateStat}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                        onDeleteStat={handleDeleteStat}
                    />
                )}
            </ManagementList>
        </Layout>
    );
};
