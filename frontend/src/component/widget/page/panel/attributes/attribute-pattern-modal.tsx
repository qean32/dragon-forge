import { useId } from 'react';
import { useGetRequest } from '@/lib/hook';
import type { AttributePattern } from '@/model';
import { modeEnum } from '@/config';
import { attributePatternService } from '@/service';
import { DialogShell } from '@/component/main/modal';
import { EditorStatus } from '@/component/widget/modal';
import { AttributePatternForm } from './attribute-pattern-form';

type Props = (
    | { mode: modeEnum.create; attributePatternId?: never }
    | { mode: modeEnum.update; attributePatternId: number }
) & {
    onClose: () => void;
    onSuccess?: (pattern: AttributePattern) => void;
};

export const RedactorAttributePatternModal = (props: Props) => {
    const { mode, onClose, onSuccess } = props;
    const titleId = useId();

    const attributePatternId = mode === modeEnum.update ? props.attributePatternId : undefined;

    const {
        result: pattern,
        loading,
        error,
        refetch,
    } = useGetRequest<{ id: number }, AttributePattern>({
        fetch: (d) => attributePatternService.get(d.id),
        params: { id: attributePatternId ?? 0 },
        enabled: mode === modeEnum.update,
    });

    if (mode === modeEnum.update && (loading || !pattern)) {
        return <EditorStatus error={error} retry={refetch} onClose={onClose} />;
    }

    return (
        <DialogShell
            titleId={titleId}
            title={mode === modeEnum.update ? 'Редактирование набора' : 'Новый набор атрибутов'}
            onClose={onClose}
            className="flex h-full min-h-0 flex-1 flex-col gap-4"
        >
            <AttributePatternForm
                mode={mode}
                attributePatternId={attributePatternId}
                defaultValues={
                    mode === modeEnum.update && pattern
                        ? {
                              name: pattern.name,
                              attributeIds: pattern.attributes?.map((s) => s.id) ?? [],
                          }
                        : undefined
                }
                onSuccess={onSuccess}
                onClose={onClose}
            />
        </DialogShell>
    );
};
