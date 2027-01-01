import { useId } from 'react';
import { TagForm } from './tag-form';
import type { Tag } from '@/model';
import { DialogShell } from '@/component/main';

interface Props {
    onClose: () => void;
    onSuccess?: (created: Tag) => void;
}

export const CreateTagModal = ({ onClose, onSuccess }: Props) => {
    const titleId = useId();

    return (
        <DialogShell titleId={titleId} title="Новый тэг" onClose={onClose}>
            <TagForm onClose={onClose} onSuccess={onSuccess} />
        </DialogShell>
    );
};
