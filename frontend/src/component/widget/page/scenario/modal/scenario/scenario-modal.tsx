import { useId } from 'react';
import { DialogShell } from '@/component/main';
import type { ScenarioDetails } from '@/model';
import { ScenarioForm } from './scenario-form';

interface Props {
    initial?: ScenarioDetails;
    submit: (details: ScenarioDetails) => Promise<boolean>;
    onClose: () => void;
}

export const ScenarioModal = ({ initial, submit, onClose }: Props) => (
    <DialogShell
        titleId={useId()}
        title={initial ? 'Редактирование сценария' : 'Новый сценарий'}
        onClose={onClose}
    >
        <ScenarioForm initial={initial} submit={submit} onClose={onClose} />
    </DialogShell>
);
