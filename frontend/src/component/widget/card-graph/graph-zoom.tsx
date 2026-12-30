import { MIN_SCALE, MAX_SCALE } from '@/lib/func/card-graph';
import { GraphIcon } from './graph-icon';

interface Props {
    scale: number;
    zoom: (factor: number) => void;
    fit: () => void;
}

export function GraphZoom({ scale, zoom, fit }: Props) {
    return (
        <nav className="graph-zoom" aria-label="Масштаб холста">
            <button
                type="button"
                aria-label="Уменьшить"
                disabled={scale <= MIN_SCALE}
                onClick={() => zoom(1 / 1.2)}
            >
                <GraphIcon name="minus" />
            </button>
            <output aria-label="Масштаб">{Math.round(scale * 100)}%</output>
            <button
                type="button"
                aria-label="Увеличить"
                disabled={scale >= MAX_SCALE}
                onClick={() => zoom(1.2)}
            >
                <GraphIcon name="plus" />
            </button>
            <button
                type="button"
                title="Показать весь граф (0)"
                aria-label="Показать весь граф"
                onClick={fit}
            >
                <GraphIcon name="fit" />
            </button>
        </nav>
    );
}
