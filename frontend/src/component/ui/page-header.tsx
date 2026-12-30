import { Icon, type IconName } from '@/assets/icon';
import type { ReactNode } from 'react';
import { Title } from './title';

interface PageHeaderProps {
    title: string;
    icon?: IconName;
    description?: string;
    actions?: ReactNode;
    className?: string;
}

export function PageHeader({
    title,
    icon = 'book',
    description,
    actions,
    className = 'flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between',
}: PageHeaderProps) {
    return (
        <header className={className}>
            <div>
                <Title
                    as="h1"
                    size="xl"
                    className="flex items-center gap-3 font-bold tracking-tight text-platinum"
                >
                    <span className="heading-glyph">
                        <Icon name={icon} size={22} />
                    </span>
                    {title}
                </Title>
                {description && (
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-text-secondary">{description}</p>
                )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
    );
}
