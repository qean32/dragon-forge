import { useId } from 'react';
import { useGetRequest } from '@/lib/hook';
import { modeEnum } from '@/config';
import { compiledPatternService } from '@/service';
import type { ComplitedAttributePattern } from '@/model';
import { CompiledPatternForm } from './compiled-pattern-form';
import { DialogShell } from '@/component/main';
import { EditorStatus } from '@/component/widget/modal';

type Props = (
    | { mode: modeEnum.create; compiledPatternId?: never }
    | { mode: modeEnum.update; compiledPatternId: number }
) & {
    onClose: () => void;
    onSuccess?: (pattern: ComplitedAttributePattern) => void;
};

export const RedactorCompiledPatternModal = (props: Props) => {
    const { mode, onClose, onSuccess } = props;
    const titleId = useId();

    const compiledPatternId = mode === modeEnum.update ? props.compiledPatternId : undefined;

    const {
        result: pattern,
        loading,
        error,
        refetch,
    } = useGetRequest<{ id: number }, ComplitedAttributePattern>({
        fetch: (d) => compiledPatternService.get(d.id),
        params: { id: compiledPatternId ?? 0 },
        enabled: mode === modeEnum.update,
    });

    if (mode === modeEnum.update && (loading || !pattern)) {
        return <EditorStatus error={error} retry={refetch} onClose={onClose} />;
    }

    return (
        <DialogShell
            titleId={titleId}
            title={
                mode === modeEnum.update ? 'Редактирование заполненного набора' : 'Новый заполненный набор'
            }
            onClose={onClose}
            className="flex h-full min-h-0 flex-1 flex-col gap-4"
        >
            <CompiledPatternForm
                mode={mode}
                compiledPatternId={compiledPatternId}
                defaultValues={
                    mode === modeEnum.update && pattern
                        ? {
                            AttributePatternId: pattern.AttributePatternId ?? null,
                            attributes: pattern.attributes ?? '',
                        }
                        : undefined
                }
                onSuccess={onSuccess}
                onClose={onClose}
            />
        </DialogShell>
    );
};
