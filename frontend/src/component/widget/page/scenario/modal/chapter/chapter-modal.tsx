import { useId } from 'react';
import { DialogShell } from '@/component/main';
import type { ApplyScenario, Chapter } from '@/model';
import { ChapterForm } from './chapter-form';

interface Props {
    chapter?: Chapter;
    apply: ApplyScenario;
    onClose: () => void;
}

export const RedactorChapterModal = ({ chapter, apply, onClose }: Props) => (
    <DialogShell titleId={useId()} title={chapter ? 'Изменить главу' : 'Новая глава'} onClose={onClose}>
        <ChapterForm chapter={chapter} apply={apply} onClose={onClose} />
    </DialogShell>
);
