import { Icon } from '@/assets/icon';
import { ManagementList } from './management-list';
import * as React from 'react';
import { useMutationRequest, useDebounce, useLocalFilter } from '@/lib/hook';
import { tagService } from '@/service';
import { handleRequest, toast_ } from '@/lib/func';
import type { Tag } from '@/model';
import { useModal, useTagsStore } from '@/store';
import { Layout } from '@/component/main';
import { PageHeader, Button, StatBadge, ControlledSearch } from '@/component/ui';
import { ConfirmModal } from '@/component/widget/modal';
import { CreateTagModal } from '@/component/widget/page/panel/tags';
import { TagLoading } from '@/component/widget/skeleton';

interface TagOption {
    value: number;
    label: string;
    tag: Tag;
}

export const Tags = () => {
    const { open, close } = useModal();
    const refetch = useTagsStore((state) => state.refetch);

    const {
        items: tags,
        loading,
        error,
        actions: { refetch: retry, deleteItem, pushItem },
    } = useMutationRequest(() => tagService.list());

    const [rawSearch, setRawSearch] = React.useState('');
    const search = useDebounce(rawSearch, 300);

    const tagOptions = React.useMemo<TagOption[]>(
        () => tags.map((tag) => ({ value: tag.id, label: tag.name, tag })),
        [tags],
    );

    const { filtered: filteredOptions } = useLocalFilter<TagOption>({
        options: tagOptions,
        query: search,
        rank: true,
        getSearchText: (o) => o.label,
    });

    const filtered = React.useMemo(() => filteredOptions.map((o) => o.tag), [filteredOptions]);

    const handleCreate = React.useCallback(() => {
        open(CreateTagModal, {
            onSuccess: pushItem,
        });
    }, [open, pushItem]);

    const handleDelete = React.useCallback(
        (tag: Tag) => {
            open(ConfirmModal, {
                title: `Удалить тег "${tag.name}"?`,
                variant: 'danger',
                onConfirm: async () => {
                    await handleRequest({
                        data: { id: tag.id },
                        fetch: (d) => tagService.delete(d.id),
                        callback: () => {
                            deleteItem(tag);
                            toast_('Тег удалён');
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
                { label: 'Теги', href: '/tags' },
            ]}
        >
            <PageHeader
                icon="tag"
                title="Теги"
                description="Управление тегами: создание и удаление. Обновление не поддерживается."
                actions={
                    <>
                        <Button icon={<Icon name="plus" />} onClick={handleCreate}>
                            Добавить тег
                        </Button>
                        <StatBadge label="Тегов" value={filtered.length} />
                    </>
                }
            />

            <div className="mt-4">
                <ControlledSearch value={rawSearch} setValue={setRawSearch} placeholder="Поиск по названию" />
            </div>

            <ManagementList
                className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
                items={filtered}
                loading={loading}
                error={error}
                retry={retry}
                Loading={TagLoading}
                emptyMessage={search ? 'По запросу «' + search + '» ничего не найдено' : undefined}
            >
                {(tag) => <TagCard tag={tag} onDelete={handleDelete} />}
            </ManagementList>
        </Layout>
    );
};
