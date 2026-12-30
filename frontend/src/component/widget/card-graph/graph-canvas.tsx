import { memo, useCallback, useMemo } from 'react';
import type { Card } from '@/model';
import type { Graph, Point } from '@/model/card-graph';
import { gridStyle, edgesOf, NODE_HEIGHT, NODE_WIDTH } from '@/lib/func/card-graph';
import { useGraphViewport } from '@/lib/hook/use-graph-viewport';
import { CardArt } from './card-art';
import { GraphZoom } from './graph-zoom';
import { Crown } from './graph-icon';

interface CanvasProps {
    nodes: Graph;
    focus: number;
    connecting: boolean;
    onChoose: (id: number) => void;
    onMove: (id: number, position: Point) => void;
}

interface NodeProps {
    card: Card;
    position: Point;
    focused: boolean;
    muted: boolean;
    onSelect: (id: number, position: Point) => void;
}

const NodeCard = memo(function NodeCard({ card, position, focused, muted, onSelect }: NodeProps) {
    const type = card.subCategory?.name || card.category?.name || card.subtitle;
    return (
        <li className="graph-node" style={{ left: position.x, top: position.y }} data-focused={focused}>
            <button
                type="button"
                data-node={card.id}
                data-muted={muted}
                aria-current={focused ? 'true' : undefined}
                aria-label={card.name + (focused ? ', в фокусе' : '')}
                onClick={() => onSelect(card.id, position)}
            >
                {focused && <Crown />}
                <CardArt card={card} />
                <span className="graph-caption">
                    {type && <span>{type}</span>}
                    <strong>{card.name}</strong>
                </span>
            </button>
        </li>
    );
});

type SceneProps = Pick<CanvasProps, 'nodes' | 'focus' | 'connecting'> & {
    onSelect: NodeProps['onSelect'];
    drag: { id: number; position: Point } | null;
};

const GraphScene = memo(function GraphScene({ nodes, focus, connecting, drag, onSelect }: SceneProps) {
    const edges = useMemo(() => edgesOf(nodes), [nodes]);
    const neighbors = useMemo(
        () =>
            new Set(
                edges.flatMap((edge) =>
                    edge.from === focus ? [edge.to] : edge.to === focus ? [edge.from] : [],
                ),
            ),
        [edges, focus],
    );
    const position = (id: number) => (drag?.id === id ? drag.position : nodes.get(id)!.position);
    return (
        <>
            {/* Непрозрачные карточки обрезают линии по скруглённому контуру. */}
            <svg className="graph-lines" width="1" height="1" aria-hidden="true">
                {edges.map(({ from, to }) => {
                    const a = position(from);
                    const b = position(to);
                    return (
                        <line
                            key={from + '-' + to}
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            vectorEffect="non-scaling-stroke"
                            data-active={from === focus || to === focus}
                        />
                    );
                })}
            </svg>
            <ul aria-label="Карточки на холсте">
                {Array.from(nodes, ([id, node]) => (
                    <NodeCard
                        key={id}
                        card={node.card}
                        position={position(id)}
                        focused={id === focus}
                        muted={connecting && neighbors.has(id)}
                        onSelect={onSelect}
                    />
                ))}
            </ul>
        </>
    );
});

export const GraphCanvas = memo(function GraphCanvas({
    nodes,
    focus,
    connecting,
    onChoose,
    onMove,
}: CanvasProps) {
    const { surface, events, view, drag, panning, zoom, fit, reveal } = useGraphViewport({
        nodes,
        onMove,
        hasDetailsPanel: true,
    });
    const onSelect = useCallback(
        (id: number, position: Point) => {
            if (!connecting) reveal(position);
            onChoose(id);
        },
        [onChoose, connecting, reveal],
    );

    const style = gridStyle(view);

    return (
        <>
            <div
                className="graph-surface"
                ref={surface}
                {...events}
                tabIndex={0}
                role="group"
                aria-describedby="graph-controls"
                aria-label="Холст связей. Стрелки перемещают холст или карточку, плюс и минус меняют масштаб."
                style={style}
                data-dragging={!!drag || panning}
                data-connecting={connecting}
            >
                <div
                    className="graph-world"
                    style={{
                        transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
                        width: NODE_WIDTH,
                        height: NODE_HEIGHT,
                    }}
                >
                    <GraphScene
                        nodes={nodes}
                        focus={focus}
                        drag={drag}
                        connecting={connecting}
                        onSelect={onSelect}
                    />
                </div>
            </div>
            <GraphZoom scale={view.scale} zoom={zoom} fit={fit} />
        </>
    );
});
