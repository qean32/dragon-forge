import { Icon } from '@/assets/icon';
import { ManagementList } from './management-list';
import { useCallback, useMemo } from 'react';
import { Layout } from '@/component/main';
import { Button, PageHeader, StatBadge } from '@/component/ui';
import { categoryService } from '@/service';
import type { Category, SubCategory } from '@/model';
import { useMutationRequest } from '@/lib/hook';
import { CategoriesLoading, ConfirmModal } from '@/component/widget';
import {
    CategoryItem,
    RedactorCategoryModal,
    RedactorSubCategoryModal,
} from '@/component/widget/page/panel/categories';
import { handleRequest, toast_ } from '@/lib/func';
import { modeEnum } from '@/config';
import { useCategoriesStore, useModal } from '@/store';

export const Categories = () => {
    const { open, close } = useModal();
    const refetch = useCategoriesStore((state) => state.refetch);

    const {
        items: categories,
        loading,
        error,
        actions: { refetch: retry, deleteItem, pushItem, updateItem },
    } = useMutationRequest(categoryService.list);

    const totalSubs = useMemo(
        () => categories.reduce((acc, c) => acc + (c.subCategories?.length ?? 0), 0),
        [categories],
    );

    const handleCreateCategory = useCallback(() => {
        open(RedactorCategoryModal, {
            mode: modeEnum.create,
            onSuccess: pushItem,
        });
    }, [open, pushItem]);

    const handleUpdateCategory = useCallback(
        (category: Category) => {
            open(RedactorCategoryModal, {
                mode: modeEnum.update,
                categoryId: category.id,
                onSuccess: updateItem,
            });
        },
        [open, updateItem],
    );

    const handleCreateSubCategory = useCallback(
        (category: Category) => {
            open(RedactorSubCategoryModal, {
                mode: modeEnum.create,
                categoryId: category.id,
                categoryName: category.name,
                onSuccess: (createdSub: SubCategory) => {
                    updateItem({
                        ...category,
                        subCategories: [...(category.subCategories ?? []), createdSub],
                    });
                },
            });
        },
        [open, updateItem],
    );

    const handleUpdateSubCategory = useCallback(
        (category: Category, sub: SubCategory) => {
            open(RedactorSubCategoryModal, {
                mode: modeEnum.update,
                subId: sub.id,
                categoryId: category.id,
                categoryName: category.name,
                onSuccess: (updatedSub: SubCategory) => {
                    updateItem({
                        ...category,
                        subCategories:
                            category.subCategories?.map((sc) =>
                                sc.id === updatedSub.id ? updatedSub : sc,
                            ) ?? [],
                    });
                },
            });
        },
        [open, updateItem],
    );

    const handleDeleteCategory = useCallback(
        (category: Category) => {
            open(ConfirmModal, {
                title: `Удалить категорию "${category.name}"?`,
                variant: 'danger',
                onConfirm: async () => {
                    await handleRequest({
                        data: { id: category.id },
                        fetch: (d) => categoryService.delete(d.id),
                        callback: () => {
                            deleteItem(category);
                            toast_('Категория удалена');
                        },
                    });
                    close();
                    refetch();
                },
            });
        },
        [open, close, deleteItem, refetch],
    );

    const handleDeleteSubCategory = useCallback(
        (category: Category, sub: SubCategory) => {
            open(ConfirmModal, {
                title: `Удалить подкатегорию "${sub.name}"?`,
                variant: 'danger',
                onConfirm: async () => {
                    await handleRequest({
                        data: { id: sub.id },
                        fetch: (d) => categoryService.deleteSub(d.id),
                        callback: () => {
                            updateItem({
                                ...category,
                                subCategories: category.subCategories?.filter((sc) => sc.id !== sub.id) ?? [],
                            });
                            toast_('Подкатегория удалена');
                        },
                    });
                    close();
                    refetch();
                },
            });
        },
        [open, close, updateItem, refetch],
    );

    return (
        <Layout
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: 'Категории', href: '/categories' },
            ]}
        >
            <PageHeader
                title="Категории"
                description="Управление структурой каталога: категории и вложенные подкатегории."
                actions={
                    <div className="flex items-center gap-2">
                        <Button icon={<Icon name="plus" />} onClick={handleCreateCategory}>
                            Добавить категорию
                        </Button>
                        <StatBadge label="Категорий" value={categories.length} />
                        <StatBadge label="Подкатегорий" value={totalSubs} />
                    </div>
                }
            />
            <ManagementList
                className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                items={categories}
                loading={loading}
                error={error}
                retry={retry}
                Loading={CategoriesLoading}
            >
                {(category) => (
                    <CategoryItem
                        category={category}
                        onUpdateCategory={handleUpdateCategory}
                        onDeleteCategory={handleDeleteCategory}
                        onUpdateSub={handleUpdateSubCategory}
                        onDeleteSub={handleDeleteSubCategory}
                        onCreateSub={handleCreateSubCategory}
                    />
                )}
            </ManagementList>
        </Layout>
    );
};
