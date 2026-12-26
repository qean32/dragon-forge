import * as React from 'react';
import { PlusIcon } from '@/assets/icon';
import { cn } from '@/lib/func';

interface Props {
    inputRef: React.RefObject<HTMLInputElement>;
    accept: string;
    count: number;
    max: number;
    dragOver: boolean;
    disabled: boolean;
    hasError: boolean;
    onDragEnter: (e: React.DragEvent<HTMLButtonElement>) => void;
    onDragOver: (e: React.DragEvent<HTMLButtonElement>) => void;
    onDragLeave: (e: React.DragEvent<HTMLButtonElement>) => void;
    onDrop: (e: React.DragEvent<HTMLButtonElement>) => void;
    onPick: () => void;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const GalleryDropzone = ({
    inputRef,
    accept,
    count,
    max,
    dragOver,
    disabled,
    hasError,
    onDragEnter,
    onDragOver,
    onDragLeave,
    onDrop,
    onPick,
    onChange,
}: Props) => (
    <>
        <input
            ref={inputRef}
            disabled={disabled}
            type="file"
            accept={accept}
            multiple
            hidden
            onChange={onChange}
        />
        <button
            type="button"
            disabled={disabled}
            onDragEnter={onDragEnter}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={disabled ? (e) => e.preventDefault() : onDrop}
            onClick={onPick}
            className={cn(
                'group/drop relative flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl',
                'border-white/20 border-2 border-dashed p-6 text-center transition-all duration-300',
                dragOver
                    ? 'scale-[1.02] border-dragon-magic bg-dragon-magic/10 shadow-[0_0_24px_rgba(139,30,30,0.35)]'
                    : 'border-smoke-border bg-dark-primary hover:border-dragon-magic/60',
                hasError && 'border-dragon',
            )}
        >
            <span
                className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full bg-dark-card text-dragon-magic transition-transform duration-300',
                    dragOver ? 'scale-110 rotate-90' : 'group-hover/drop:scale-101',
                )}
            >
                <PlusIcon />
            </span>

            <span className="text-sm font-medium text-smoke transition-colors group-hover/drop:text-dragon-magic">
                Перетащите картинки или нажмите
            </span>
            <span className="text-smoke-muted text-lg group-hover/drop:text-dragon-magic">
                {count}/{max}
            </span>
        </button>
    </>
);
