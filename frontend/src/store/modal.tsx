import type { ComponentType, ReactNode } from 'react';
import { create } from 'zustand';

type ModalComponent<P> = ComponentType<P & { onClose: () => void }>;

export interface ModalEntry {
    id: number;
    render: (onClose: () => void) => ReactNode;
}

interface ModalState {
    stack: ModalEntry[];
    open: <const P extends object>(Component: ModalComponent<P>, props: P) => void;
    close: (id?: number) => void;
}

let nextId = 0;

export const useModalStore = create<ModalState>((set) => ({
    stack: [],
    open: (Component, props) => {
        const entry: ModalEntry = {
            id: ++nextId,
            render: (onClose) => <Component {...props} onClose={onClose} />,
        };
        set((state) => ({ stack: [...state.stack, entry] }));
    },
    close: (id) =>
        set((state) => ({
            stack: id == null ? state.stack.slice(0, -1) : state.stack.filter((entry) => entry.id !== id),
        })),
}));

export function useModal() {
    const open = useModalStore((state) => state.open);
    const close = useModalStore((state) => state.close);
    return { open, close };
}
