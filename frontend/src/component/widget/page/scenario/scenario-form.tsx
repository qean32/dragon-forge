import { useState } from 'react';
import { EditorDialog, type FormProps } from '@/component/widget/other/graph';
import type { ScenarioDetails } from '@/model';

interface Props extends FormProps {
    kind: 'scenario' | 'chapter';
    initial?: ScenarioDetails;
    submit: (details: ScenarioDetails) => void;
    remove?: () => void;
}

export function ScenarioForm({ kind, initial, submit, remove, ...props }: Props) {
    const [title, setTitle] = useState(initial?.title ?? '');
    const [description, setDescription] = useState(initial?.description ?? '');
    const chapter = kind === 'chapter';
    const heading = chapter
        ? initial
            ? 'Изменить главу'
            : 'Новая глава'
        : initial
          ? 'Настройки сценария'
          : 'Новый сценарий';
    return (
        <EditorDialog
            {...props}
            title={heading}
            accept={initial ? 'Сохранить' : chapter ? 'Добавить главу' : 'Создать сценарий'}
            submit={() => submit({ title: title.trim(), description })}
            remove={remove}
            warning={
                (chapter ? 'Глава' : 'Сценарий') +
                ' «' +
                initial?.title +
                '» и ' +
                (chapter ? 'её текст будут удалены.' : 'тексты всех глав будут удалены.') +
                ' Прикреплённые карточки останутся в каталоге.'
            }
        >
            <label>
                {chapter ? 'Название главы' : 'Название сценария'}
                <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                    pattern=".*\S.*"
                    placeholder={chapter ? 'Например, Пролог' : 'Например, Пепел королевства'}
                />
            </label>
            {!chapter && (
                <label>
                    Описание
                    <textarea
                        rows={4}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Кратко опишите сюжетную линию"
                    />
                </label>
            )}
        </EditorDialog>
    );
}
