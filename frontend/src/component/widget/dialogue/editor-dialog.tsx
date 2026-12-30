import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { GraphIcon } from '../card-graph/graph-icon';
import { DialogueIcon } from './dialogue-icon';
import type { DialogueGraph, SaveAction } from '@/model/dialogue';

export interface FormProps {
    busy: boolean;
    close: () => void;
    error?: string;
    conflict?: boolean;
    conflictMessage?: string;
}

export interface GraphFormProps extends FormProps {
    graph: DialogueGraph;
    save: SaveAction;
}

interface Props extends FormProps {
    title: string;
    children: ReactNode;
    accept?: string;
    submit?: () => void;
    remove?: () => void;
    warning?: string;
}

function cycleFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;
    const controls = Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>(
            'button:enabled,input:enabled,textarea:enabled,select:enabled',
        ),
    ).filter((el) => el.getClientRects().length);
    const first = controls[0],
        last = controls[controls.length - 1];
    if (!first) {
        event.preventDefault();
        return;
    }
    const outside = !controls.some((el) => el === document.activeElement);
    if (outside || document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
    }
}

export function EditorDialog({
    title,
    children,
    busy,
    close,
    submit,
    accept = 'Сохранить',
    remove,
    warning,
    error,
    conflict,
    conflictMessage = 'Данные изменились. Закройте окно и нажмите «Обновить граф».',
}: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const heading = useId();
    const [deleting, setDeleting] = useState(false);
    const cancel = () => {
        if (!busy) {
            if (deleting) setDeleting(false);
            else close();
        }
    };
    useLayoutEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        dialog.showModal();
        return () => dialog.close();
    }, []);
    useLayoutEffect(() => {
        const element = ref.current;
        const target = element?.querySelector<HTMLElement>(
            deleting
                ? 'footer button'
                : 'input:not([type="checkbox"]),textarea,select,.dialogue-preview h3,footer button',
        );
        target?.focus({ preventScroll: true });
    }, [deleting]);

    return (
        <dialog
            ref={ref}
            onKeyDown={cycleFocus}
            className="dialogue-modal"
            aria-labelledby={heading}
            onCancel={(event) => {
                event.preventDefault();
                cancel();
            }}
        >
            <form
                aria-busy={busy}
                onSubmit={(event) => {
                    event.preventDefault();
                    if (!busy && !conflict) {
                        if (deleting) remove?.();
                        else submit?.();
                    }
                }}
            >
                <header>
                    <h2 id={heading}>{deleting ? 'Подтвердите удаление' : title}</h2>
                    <button
                        type="button"
                        className="graph-square"
                        aria-label="Закрыть"
                        onClick={cancel}
                        disabled={busy}
                    >
                        <GraphIcon name="close" />
                    </button>
                </header>
                <div className="dialogue-body" hidden={deleting}>
                    <fieldset disabled={busy || deleting}>{children}</fieldset>
                </div>
                {deleting && <p className="dialogue-warning">{warning}</p>}
                {(error || conflict) && (
                    <p role="alert" className="dialogue-alert">
                        {conflict ? conflictMessage : error}
                    </p>
                )}
                <footer>
                    {remove && !deleting && (
                        <button
                            type="button"
                            className="graph-square dialogue-delete"
                            aria-label="Удалить"
                            disabled={busy || conflict}
                            onClick={() => setDeleting(true)}
                        >
                            <DialogueIcon name="trash" />
                        </button>
                    )}
                    <button type="button" className="graph-square" disabled={busy} onClick={cancel}>
                        {submit ? 'Отмена' : 'Закрыть'}
                    </button>
                    {submit && (
                        <button className="graph-action" type="submit" disabled={busy || conflict}>
                            {busy ? 'Сохранение…' : deleting ? 'Удалить' : accept}
                        </button>
                    )}
                </footer>
            </form>
        </dialog>
    );
}
