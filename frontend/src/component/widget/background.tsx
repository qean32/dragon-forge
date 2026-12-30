import { Illustration } from '@/component/ui/illustration';
import { cn } from '@/lib/func';

interface Props {
    className?: string;
}

export const Background = ({ className }: Props) => (
    <div
        className={cn('pointer-events-none absolute inset-0 z-0 overflow-hidden', className)}
        aria-hidden="true"
    >
        <div className="absolute inset-0 opacity-30">
            <Illustration art="port" />
        </div>
        <div className="absolute inset-0 bg-radial from-dark/80 to-dark/30" />
    </div>
);
