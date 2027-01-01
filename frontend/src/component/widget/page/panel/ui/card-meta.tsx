import type { ReactNode } from 'react';
import { IdBadge } from './id-badge';

interface Props {
    id: number | string;
    children?: ReactNode;
}

export const CardMeta = ({ id, children }: Props) => (
    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-text-secondary">
        <IdBadge id={id} />
        {children !== undefined && (
            <>
                <span className="text-text-secondary/60" aria-hidden="true">
                    ·
                </span>
                <span>{children}</span>
            </>
        )}
    </p>
);
