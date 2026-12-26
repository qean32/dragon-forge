import { EditorStatus } from './editor-status';
import { useId } from 'react';
import { useGetRequest } from '@/lib/hook';
import { SubCategoryForm } from '@/component/widget/form/modal/subcategory';
import type { SubCategory } from '@/model';
import { DialogShell } from '@/component/core';
import { modeEnum } from '@/config';
import { categoryService } from '@/service';

type Props = ({ mode: modeEnum.create; subId?: never } | { mode: modeEnum.update; subId: number }) & {
    categoryId: number;
    categoryName?: string;
    onClose: () => void;
    onSuccess?: (sub: SubCategory) => void;
};

export const RedactorSubCategoryModal = ({
    mode,
    categoryId,
    categoryName,
    subId,
    onClose,
    onSuccess,
}: Props) => {
    const titleId = useId();
    const descriptionId = useId();

    const isUpdate = mode === modeEnum.update;

    const {
        result: sub,
        loading,
        error,
        refetch,
    } = useGetRequest<{ id: number }, SubCategory>({
        fetch: (d) => categoryService.getSub(d.id),
        params: { id: subId ?? 0 },
        enabled: isUpdate,
    });

    if (isUpdate && (loading || !sub)) {
        return <EditorStatus error={error} retry={refetch} onClose={onClose} />;
    }

    return (
        <DialogShell
            titleId={titleId}
            title={isUpdate ? 'Редактирование подкатегории' : 'Новая подкатегория'}
            descriptionId={descriptionId}
            description={categoryName ? `В категории «${categoryName}»` : undefined}
            onClose={onClose}
        >
            <SubCategoryForm
                mode={mode}
                subId={subId}
                categoryId={categoryId}
                defaultValues={isUpdate && sub ? { name: sub.name } : undefined}
                onClose={onClose}
                onSuccess={onSuccess}
            />
        </DialogShell>
    );
};
