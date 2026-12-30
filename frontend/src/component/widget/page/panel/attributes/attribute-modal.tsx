import { useId } from 'react';
import { useGetRequest } from '@/lib/hook';
import type { Attribute } from '@/model';
import { modeEnum } from '@/config';
import { attributeService } from '@/service';
import { DialogShell } from '@/component/main/modal';
import { EditorStatus } from '@/component/widget/modal';
import { AttributeForm } from './attribute-form';

type Props = ({ mode: modeEnum.create; statId?: never } | { mode: modeEnum.update; statId: number }) & {
    onClose: () => void;
    onSuccess?: (attribute: Attribute) => void;
};

export const RedactorAttributeModal = (props: Props) => {
    const { mode, onClose, onSuccess } = props;
    const titleId = useId();

    const statId = mode === modeEnum.update ? props.statId : undefined;

    const {
        result: attribute,
        loading,
        error,
        refetch,
    } = useGetRequest<{ id: number }, Attribute>({
        fetch: (d) => attributeService.get(d.id),
        params: { id: statId ?? 0 },
        enabled: mode === modeEnum.update,
    });

    if (mode === modeEnum.update && (loading || !attribute)) {
        return <EditorStatus error={error} retry={refetch} onClose={onClose} />;
    }

    return (
        <DialogShell
            titleId={titleId}
            title={mode === modeEnum.update ? 'Редактирование атрибута' : 'Новый атрибут'}
            onClose={onClose}
            className="flex h-full min-h-0 flex-1 flex-col gap-4"
        >
            <AttributeForm
                mode={mode}
                statId={statId}
                defaultValues={
                    mode === modeEnum.update && attribute
                        ? {
                              name: attribute.name,
                              formulaName: attribute.formulaname,
                              description: attribute.description ?? '',
                              formula: attribute.formula ?? '',
                          }
                        : undefined
                }
                onSuccess={onSuccess}
                onClose={onClose}
            />
        </DialogShell>
    );
};
