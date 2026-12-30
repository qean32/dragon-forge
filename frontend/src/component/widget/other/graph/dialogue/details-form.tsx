import { useState } from 'react';
import type { DialogueDetails } from '@/model';
import { EditorDialog, type FormProps } from './editor-dialog';

interface Props extends FormProps {
    initial?: DialogueDetails;
    submit: (details: DialogueDetails) => void;
    remove?: () => void;
}

export function DetailsForm({ initial, submit, remove, ...props }: Props) {
    const [title, setTitle] = useState(initial?.title ?? '');
    const [description, setDescription] = useState(initial?.description ?? '');
    const [context, setContext] = useState(initial?.context ?? '');
    return (
        <EditorDialog
            {...props}
            title={initial ? 'Настройки диалога' : 'Новый диалог'}
            accept={initial ? 'Сохранить' : 'Создать диалог'}
            submit={() => submit({ title: title.trim(), description, context })}
            remove={remove}
            warning={'Будут удалены диалог «' + initial?.title + '», все его реплики и переходы.'}
        >
            <label>
                Название
                <input
                    required
                    pattern=".*\S.*"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Например, у городских ворот"
                />
            </label>
            <label>
                Описание
                <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="О чём этот разговор?"
                />
            </label>
            <label>
                Контекст
                <textarea
                    rows={3}
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="Место, участники и условия начала"
                />
            </label>
        </EditorDialog>
    );
}
