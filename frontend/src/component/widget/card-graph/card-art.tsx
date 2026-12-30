import type { Card } from '@/model';
import { Cover } from '@/component/ui/illustration';
export function CardArt({ card }: { card: Card }) {
    return (
        <span className="graph-art" aria-hidden="true">
            <Cover card={card} />
        </span>
    );
}
