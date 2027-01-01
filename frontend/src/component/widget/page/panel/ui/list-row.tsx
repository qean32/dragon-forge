import type { ReactNode } from 'react';

interface Props {
    label: string;
    actions?: ReactNode;
}

export const ListRow = ({ label, actions }: Props) => (
    <li className="group/sub flex items-center justify-between gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-dark-primary/60">
        <div className="flex min-w-0 items-center gap-2">
            <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-text-secondary/40 transition-colors group-hover/sub:bg-platinum"
                aria-hidden="true"
            />
            <span className="truncate text-sm text-text-secondary transition-colors group-hover/sub:text-platinum">
                {label}
            </span>
        </div>
        {actions}
    </li>
);
