import * as React from 'react';
import { useModalStore } from '@/store';
import { MRoot } from './modal-root';

export const ModalHost: React.FC = () => {
    const stack = useModalStore((s) => s.stack);
    const close = useModalStore((s) => s.close);

    if (stack.length === 0) return null;

    return (
        <>
            {stack.map((entry, index) => (
                <MRoot
                    key={entry.id}
                    entry={entry}
                    isTop={index === stack.length - 1}
                    onClose={() => close(entry.id)}
                />
            ))}
        </>
    );
};
