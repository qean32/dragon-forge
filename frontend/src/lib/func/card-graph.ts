import type { Card } from '../../model';
import type { Graph, GraphEdge, GraphNode, Point, Viewport } from '../../model/card-graph';

export const NODE_WIDTH = 156;
export const NODE_HEIGHT = 208;
export const MIN_SCALE = 0.15;
export const MAX_SCALE = 2.4;

export function gridStyle(view: Viewport) {
    const step = 28 * view.scale;
    return {
        backgroundSize: step + 'px ' + step + 'px',
        backgroundPosition: view.x - step / 2 + 'px ' + (view.y - step / 2) + 'px',
    };
}

export function zoomAt(view: Viewport, anchor: Point, requested: number): Viewport {
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, requested));
    const ratio = scale / view.scale;
    return {
        scale,
        x: anchor.x - (anchor.x - view.x) * ratio,
        y: anchor.y - (anchor.y - view.y) * ratio,
    };
}

export type Positions = ReadonlyMap<number, { position: Point }>;
export const cardSize = { width: NODE_WIDTH, height: NODE_HEIGHT, top: 42 };

export function fitGraph(nodes: Positions, width: number, height: number, size = cardSize): Viewport {
    const positions = Array.from(nodes.values(), (n) => n.position);
    if (!positions.length) return { x: width / 2, y: height / 2, scale: 1 };
    const xs = positions.map((p) => p.x);
    const ys = positions.map((p) => p.y);
    const left = Math.min(...xs) - size.width / 2;
    const right = Math.max(...xs) + size.width / 2;
    const top = Math.min(...ys) - size.height / 2 - size.top;
    const bottom = Math.max(...ys) + size.height / 2;
    const scale = Math.max(
        MIN_SCALE,
        Math.min(1, (width - 100) / (right - left), (height - 120) / (bottom - top)),
    );
    return {
        x: (width - (left + right) * scale) / 2,
        y: (height - 36 - (top + bottom) * scale) / 2,
        scale,
    };
}

// Раскладываем только новые карточки. Уже перемещённые узлы сохраняют свои координаты.
function freePosition(nodes: Graph, center: Point, index: number, count: number): Point {
    const angle =
        count === 3
            ? ([205, 344, 44][index] * Math.PI) / 180
            : count < 3
              ? Math.PI * index
              : Math.PI * ((2 * index) / count - 0.8);
    for (let ring = 1; ; ring++) {
        const slots = 8 * ring;
        for (let i = 0; i < slots; i++) {
            const a = angle + (Math.PI * 2 * i) / slots;
            const x = center.x + Math.cos(a) * 335 * ring;
            const y = center.y + Math.sin(a) * 288 * ring;
            let taken = false;
            for (const { position: p } of nodes.values()) {
                if (Math.abs(p.x - x) < NODE_WIDTH + 44 && Math.abs(p.y - y) < NODE_HEIGHT + 64) {
                    taken = true;
                    break;
                }
            }
            if (!taken) return { x, y };
        }
    }
}

export function expandGraph(previous: Graph, card: Card): Graph {
    const nodes = new Map<number, GraphNode>(previous);
    const position = nodes.get(card.id)?.position ?? { x: 0, y: 0 };
    nodes.set(card.id, { card, position, expanded: true });
    const children = card.related ?? [];
    children.forEach((child, index) => {
        if (child.id <= 0 || nodes.has(child.id)) return;
        nodes.set(child.id, {
            card: child,
            position: freePosition(nodes, position, index, children.length),
            expanded: false,
        });
    });
    return nodes;
}

export function edgesOf(nodes: Graph): GraphEdge[] {
    const seen = new Set<string>();
    const edges: GraphEdge[] = [];
    for (const [from, node] of nodes) {
        if (!node.expanded) continue;
        for (const { id: to } of node.card.related ?? []) {
            const key = from < to ? from + ':' + to : to + ':' + from;
            if (from === to || !nodes.has(to) || seen.has(key)) continue;
            seen.add(key);
            edges.push({ from, to });
        }
    }
    return edges;
}

export function relationError(nodes: Graph, from: number, to: number): string | null {
    if (!nodes.has(from) || !Number.isSafeInteger(to) || to <= 0 || to > 2147483647)
        return 'Карточка не найдена';
    if (from === to) return 'Нельзя связать карточку с самой собой';
    if (
        nodes.get(from)?.card.related?.some((card) => card.id === to) ||
        nodes.get(to)?.card.related?.some((card) => card.id === from)
    )
        return 'Карточки уже связаны';
    return null;
}
