import { useId } from 'react';
import type { Scenario, ScenarioVersion } from '@/model';
import { DialogShell } from '@/component/main';
import { ChapterForm } from './chapter-form';

type Props = {
    version: ScenarioVersion;
    onClose: () => void;
    onSuccess?: (updated: Scenario) => void;
};

export const RedactorChapterModal = ({ version, onClose, onSuccess }: Props) => {
    const titleId = useId();

    return (
        <DialogShell titleId={titleId} title="Новая глава" onClose={onClose}>
            <ChapterForm version={version} onClose={onClose} onSuccess={onSuccess} />
        </DialogShell>
    );
};
