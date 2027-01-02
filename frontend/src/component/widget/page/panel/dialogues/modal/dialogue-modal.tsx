import { useId } from 'react';
import { DialogShell } from '@/component/main';
import { DetailsEditor } from '@/component/widget/modal';
import { modeEnum } from '@/config';
import type { Dialogue, DialogueDetails } from '@/model';
import { dialogueService } from '@/service';
import { DetailsForm } from './details-form';

interface Props {
    initial?: DialogueDetails;
    submit: (details: DialogueDetails) => Promise<boolean>;
    onClose: () => void;
}

export const DialogueModal = ({ initial, submit, onClose }: Props) => (
    <DialogShell
        titleId={useId()}
        title={initial ? 'Редактирование диалога' : 'Новый диалог'}
        onClose={onClose}
    >
        <DetailsForm initial={initial} submit={submit} onClose={onClose} />
    </DialogShell>
);

type RedactorProps = (
    | { mode: modeEnum.create; dialogueId?: never }
    | { mode: modeEnum.update; dialogueId: number }
) & {
    onClose: () => void;
    onConflict?: () => void;
    onSuccess?: (dialogue: Dialogue) => void;
};

export const RedactorDialogueModal = ({ dialogueId, onClose, onSuccess, onConflict }: RedactorProps) => (
    <DetailsEditor<DialogueDetails, Dialogue>
        id={dialogueId}
        fetch={dialogueService.get}
        create={dialogueService.create}
        update={(current, details) => dialogueService.save(current, { type: 'details', details })}
        onSuccess={onSuccess}
        onConflict={onConflict}
        onClose={onClose}
    >
        {(initial, submit) => <DialogueModal initial={initial} submit={submit} onClose={onClose} />}
    </DetailsEditor>
);
