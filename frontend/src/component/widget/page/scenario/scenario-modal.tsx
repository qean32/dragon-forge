import { useId } from 'react';
import { useGetRequest } from '@/lib/hook';
import type { Scenario } from '@/model';
import { scenarioService } from '@/service';
import { DialogShell } from '@/component/main';
import { EditorStatus } from '@/component/widget/modal';
import { ScenarioForm } from './scenario-form';

type Props = {
    scenarioId: number;
    onClose: () => void;
    onSuccess?: (scenario: Scenario) => void;
};

export const ScenarioModal = ({ scenarioId, onClose, onSuccess }: Props) => {
    const titleId = useId();

    const {
        result: scenario,
        loading,
        error,
        refetch,
    } = useGetRequest<{ id: number }, Scenario>({
        fetch: (d) => scenarioService.get(d.id),
        params: { id: scenarioId },
    });

    if (loading || !scenario) {
        return <EditorStatus error={error} retry={refetch} onClose={onClose} />;
    }

    return (
        <DialogShell
            titleId={titleId}
            title="Редактирование сценария"
            onClose={onClose}
            className="flex h-full min-h-0 flex-1 flex-col gap-4"
        >
            <ScenarioForm
                version={{ id: scenario.id, revision: scenario.revision }}
                defaultValues={{
                    title: scenario.details.title,
                    description: scenario.details.description,
                }}
                onSuccess={onSuccess}
                onClose={onClose}
            />
        </DialogShell>
    );
};
