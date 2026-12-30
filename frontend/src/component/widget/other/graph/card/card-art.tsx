import { Cover } from '@/component/ui';
import type { Card } from '@/model';

export function CardArt({ card }: { card: Card }) {
    return (
        <span className="graph-art" aria-hidden="true">
            <Cover card={card} />
        </span>
    );
}
