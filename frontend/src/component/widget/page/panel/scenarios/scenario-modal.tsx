import { DetailsEditor } from '@/component/widget/modal';
import { ScenarioModal } from '@/component/widget/page/scenario';
import type { Scenario, ScenarioDetails } from '@/model';
import { modeEnum } from '@/config';
import { scenarioService } from '@/service';

type Props = (
    | { mode: modeEnum.create; scenarioId?: never }
    | { mode: modeEnum.update; scenarioId: number }
) & {
    onClose: () => void;
    onConflict?: () => void;
    onSuccess?: (scenario: Scenario) => void;
};

export const RedactorScenarioModal = ({ scenarioId, onClose, onSuccess, onConflict }: Props) => (
    <DetailsEditor<ScenarioDetails, Scenario>
        id={scenarioId}
        fetch={scenarioService.get}
        create={scenarioService.create}
        update={(current, details) => scenarioService.change(current, { type: 'details', details })}
        onSuccess={onSuccess}
        onConflict={onConflict}
        onClose={onClose}
    >
        {(initial, submit) => <ScenarioModal initial={initial} submit={submit} onClose={onClose} />}
    </DetailsEditor>
);
