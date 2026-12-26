import * as React from 'react';
import { useHint } from './context';

export interface HintTriggerProps {
    children: React.ReactNode;
}

export const HintTrigger = ({ children }: HintTriggerProps) => {
    const { setOpen } = useHint();

    return (
        <span
            className="inline-flex"
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            {children}
        </span>
    );
};
