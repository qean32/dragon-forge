import * as React from 'react';
import { useModalStore } from '@/store';
import { MRoot } from './modal-root';

export const ModalHost: React.FC = () => {
    const stack = useModalStore((s) => s.stack);
    const close = useModalStore((s) => s.close);

    const visible = stack.length > 0;
    React.useEffect(() => {
        if (!visible) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, [visible]);

    if (!visible) return null;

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
