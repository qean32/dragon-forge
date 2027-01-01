import { EditorStatus } from '@/component/widget/modal';
import { useId } from 'react';
import { useGetRequest } from '@/lib/hook';
import type { Scenario } from '@/model';
import { modeEnum } from '@/config';
import { ScenarioForm } from './scenario-form';
import { scenarioService } from '@/service';
import { DialogShell } from '@/component/main';

type Props = (
    | { mode: modeEnum.create; scenarioId?: never }
    | { mode: modeEnum.update; scenarioId: number }
) & {
    onClose: () => void;
    onSuccess?: (scenario: Scenario) => void;
};

export const RedactorScenarioModal = (props: Props) => {
    const { mode, onClose, onSuccess } = props;
    const titleId = useId();

    const scenarioId = mode === modeEnum.update ? props.scenarioId : undefined;

    const {
        result: scenario,
        loading,
        error,
        refetch,
    } = useGetRequest<{ id: number }, Scenario>({
        fetch: (d) => scenarioService.get(d.id),
        params: { id: scenarioId ?? 0 },
        enabled: mode === modeEnum.update,
    });

    if (mode === modeEnum.update && (loading || !scenario)) {
        return <EditorStatus error={error} retry={refetch} onClose={onClose} />;
    }

    return (
        <DialogShell
            titleId={titleId}
            title={mode === modeEnum.update ? 'Редактирование сценария' : 'Новый сценарий'}
            onClose={onClose}
            className="flex h-full min-h-0 flex-1 flex-col gap-4"
        >
            <ScenarioForm
                mode={mode}
                scenarioId={scenarioId}
                revision={scenario?.revision}
                defaultValues={scenario?.details}
                onSuccess={onSuccess}
                onClose={onClose}
            />
        </DialogShell>
    );
};
