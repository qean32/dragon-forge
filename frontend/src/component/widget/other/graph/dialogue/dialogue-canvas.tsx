import { memo, useMemo } from 'react';
import type { DialogueGraph, DialoguePoint, DialogueEdge, Point } from '@/model';
import { DialogueIcon } from './dialogue-icon';
import { speakers, edgePath, dialogueSize, gridStyle } from '@/lib/func/utils';
import { useGraphViewport } from '@/lib/hook';
import { GraphIcon, GraphZoom } from '../card';

interface Props {
    graph: DialogueGraph;
    onNode: (node?: DialoguePoint, parent?: DialoguePoint) => void;
    onEdge: (edge: DialogueEdge) => void;
    disabled: boolean;
    onMove: (id: number, position: Point) => void;
}

interface NodeProps {
    node: DialoguePoint;
    start: boolean;
    position: Point;
    onNode: Props['onNode'];
    disabled: boolean;
}

const PointCard = memo(function PointCard({ node, start, position, onNode, disabled }: NodeProps) {
    const terminal = node.kind === 2;
    return (
        <li
            className="dialogue-point"
            style={{ left: position.x, top: position.y }}
            data-speaker={node.speaker}
            data-end={terminal}
        >
            <button
                type="button"
                className="dialogue-line"
                data-node={node.id}
                disabled={disabled}
                onClick={() => onNode(node)}
            >
                <span className="dialogue-role">
                    <DialogueIcon
                        name={node.speaker === 1 ? 'person' : node.speaker === 2 ? 'diamond' : 'chat'}
                        size={15}
                    />
                    {speakers[node.speaker]}
                    {start && <span className="dialogue-start">Старт</span>}
                    {terminal && (
                        <span className="dialogue-end">
                            <DialogueIcon name="flag" size={13} />
                            Финал
                        </span>
                    )}
                    <small>#{node.id}</small>
                </span>
                <span className="dialogue-text">{node.text}</span>
            </button>
            {!terminal && (
                <button
                    type="button"
                    className="dialogue-branch"
                    title="Добавить ветку"
                    aria-label={'Добавить ветку к реплике №' + node.id}
                    disabled={disabled}
                    onClick={() => onNode(undefined, node)}
                >
                    <GraphIcon name="plus" size={15} />
                </button>
            )}
        </li>
    );
});

type SceneProps = Omit<Props, 'onMove'> & { drag: { id: number; position: Point } | null };

const Scene = memo(function Scene({ graph, onNode, onEdge, disabled, drag }: SceneProps) {
    const byId = useMemo(() => new Map(graph.nodes.map((n) => [n.id, n])), [graph.nodes]);
    const position = (node: DialoguePoint) => (drag?.id === node.id ? drag.position : node);
    const edges = graph.nodes.flatMap((node) =>
        node.choices.flatMap((edge) => {
            const target = byId.get(edge.targetId);
            if (!target) return [];
            const path = edgePath(position(node), position(target));
            const group = node.choices.filter((other) => other.targetId === target.id);
            const offset = group.findIndex((other) => other.id === edge.id) - (group.length - 1) / 2;
            const reverse = target.choices.some((item) => item.targetId === node.id);
            const shift = offset * 29 + (reverse ? (node.id < target.id ? -16 : 16) : 0);
            return [{ edge, ...path, y: path.y + shift }];
        }),
    );
    return (
        <>
            <svg width="1" height="1" className="graph-lines" aria-hidden="true" fill="none">
                <defs>
                    <marker
                        id="transition-tip"
                        viewBox="0 0 8 8"
                        refX="7"
                        refY="4"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                    >
                        <path d="M0 0 8 4 0 8z" fill="#d2cfc9" stroke="none" />
                    </marker>
                </defs>
                {edges.map(({ edge, d }) => (
                    <path key={edge.id} d={d} markerEnd="url(#transition-tip)" />
                ))}
            </svg>
            <ul aria-label="Переходы">
                {edges.map(({ edge, x, y }) => (
                    <li className="dialogue-choice" key={edge.id} style={{ left: x, top: y }}>
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => onEdge(edge)}
                            title={edge.label}
                            aria-label={edge.label + ', переход от ' + edge.sourceId + ' к ' + edge.targetId}
                        >
                            {edge.label}
                        </button>
                    </li>
                ))}
            </ul>
            <ul aria-label="Реплики">
                {graph.nodes.map((node) => (
                    <PointCard
                        key={node.id}
                        node={node}
                        start={node.id === graph.startId}
                        position={position(node)}
                        onNode={onNode}
                        disabled={disabled}
                    />
                ))}
            </ul>
        </>
    );
});

export const DialogueCanvas = memo(function DialogueCanvas({ graph, onNode, onEdge, disabled, onMove }: Props) {
    const nodes = useMemo(() => new Map(graph.nodes.map((n) => [n.id, { position: n }])), [graph.nodes]);
    const { surface, events, view, drag, panning, fit, zoom } = useGraphViewport({
        nodes,
        onMove,
        size: dialogueSize,
    });
    return (
        <section className="graph-workspace" aria-label="Граф диалога">
            <div
                role="group"
                aria-label="Холст. Стрелки перемещают реплику или фон, плюс и минус меняют масштаб."
                className="graph-surface"
                tabIndex={0}
                data-dragging={!!drag || panning}
                ref={surface}
                {...events}
                style={gridStyle(view)}
            >
                <div
                    className="graph-world"
                    style={{
                        width: dialogueSize.width,
                        height: dialogueSize.height,
                        transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
                    }}
                >
                    <Scene graph={graph} drag={drag} onNode={onNode} onEdge={onEdge} disabled={disabled} />
                </div>
            </div>
            {nodes.size === 0 ? (
                <div className="dialogue-empty">
                    <DialogueIcon name="chat" size={40} />
                    <h2>С чего начнётся разговор?</h2>
                    <button type="button" className="graph-action" disabled={disabled} onClick={() => onNode()}>
                        <GraphIcon name="plus" />
                        Первая реплика
                    </button>
                </div>
            ) : (
                <>
                    <GraphZoom scale={view.scale} zoom={zoom} fit={fit} />
                    <p className="graph-hint">Плюс у реплики добавляет ветку · Колесо меняет масштаб</p>
                </>
            )}
        </section>
    );
});
