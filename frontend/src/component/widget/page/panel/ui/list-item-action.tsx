import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

export const ListItemActions = ({ children }: Props) => (
    <div className="flex items-center gap-1 opacity-0 transition-all duration-200 focus-within:opacity-100 group-hover/sub:opacity-100 motion-reduce:opacity-100 [@media(hover:none)]:opacity-100">
        {children}
    </div>
);
