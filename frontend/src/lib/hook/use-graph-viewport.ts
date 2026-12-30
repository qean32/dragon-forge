import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent, MouseEvent, KeyboardEvent } from 'react';
import type { Point, Viewport } from '@/model/card-graph';
import { fitGraph, NODE_WIDTH, zoomAt, cardSize, type Positions } from '@/lib/func/card-graph';

type Gesture =
    | { kind: 'pan'; pointer: number; start: Point; origin: Viewport }
    | { kind: 'move'; pointer: number; start: Point; id: number; origin: Point };

interface Options {
    nodes: Positions;
    size?: typeof cardSize;
    hasDetailsPanel?: boolean;
    onMove: (id: number, position: Point) => void;
}

function widthBesidePanel(width: number): number {
    const panel = window.matchMedia('(max-width:740px)').matches ? 320 : Math.min(width * 0.42, 368);
    return width - panel;
}

export function useGraphViewport({ nodes, onMove, size = cardSize, hasDetailsPanel = false }: Options) {
    const surface = useRef<HTMLDivElement>(null);
    const gesture = useRef<Gesture | null>(null);
    const dragged = useRef(false);
    const [drag, setDrag] = useState<{ id: number; position: Point } | null>(null);
    const [view, setView] = useState<Viewport>({ x: 0, y: 0, scale: 1 });
    const [panning, setPanning] = useState(false);
    const currentGraph = useRef(nodes);

    useLayoutEffect(() => {
        const element = surface.current;
        if (element && nodes.size > currentGraph.current.size) {
            // При раскрытии следующего уровня новые соседи могут оказаться за краем окна.
            const width = hasDetailsPanel ? widthBesidePanel(element.clientWidth) : element.clientWidth;
            if (width > size.width) setView(fitGraph(nodes, width, element.clientHeight, size));
        }
        currentGraph.current = nodes;
    }, [nodes, size, hasDetailsPanel]);

    // В режиме выбора цели панель каталога занимает часть рабочей области.
    // Информационная панель не меняет размеры холста.
    useLayoutEffect(() => {
        const element = surface.current;
        if (!element) return;
        const observer = new ResizeObserver(() => {
            setView(fitGraph(currentGraph.current, element.clientWidth, element.clientHeight, size));
        });
        observer.observe(element);
        const wheel = (event: WheelEvent) => {
            event.preventDefault();
            if (gesture.current) return;
            const bounds = element.getBoundingClientRect();
            const anchor = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
            const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
            setView((v) => zoomAt(v, anchor, v.scale * Math.exp(-delta * 0.0016)));
        };
        element.addEventListener('wheel', wheel, { passive: false });
        return () => {
            element.removeEventListener('wheel', wheel);
            observer.disconnect();
        };
    }, [size]);

    function fit() {
        const element = surface.current;
        if (element) setView(fitGraph(nodes, element.clientWidth, element.clientHeight, size));
    }

    function zoom(factor: number) {
        const element = surface.current;
        if (!element) return;
        const center = { x: element.clientWidth / 2, y: element.clientHeight / 2 };
        setView((v) => zoomAt(v, center, v.scale * factor));
    }

    function onPointerDown(event: PointerEvent<HTMLDivElement>) {
        if (event.button !== 0 || !event.isPrimary || gesture.current) return;
        dragged.current = false;
        const target = event.target as Element;
        if (target.closest('button:not([data-node])')) return;
        const id = Number(target.closest<HTMLElement>('[data-node]')?.dataset.node);
        const node = nodes.get(id);
        const start = { x: event.clientX, y: event.clientY };
        const pointer = event.pointerId;
        gesture.current = node
            ? { kind: 'move', id, pointer, start, origin: node.position }
            : { kind: 'pan', pointer, start, origin: view };
        // Захват на кнопке сохраняет обычный click при коротком нажатии.
        (target.closest('button') ?? event.currentTarget).setPointerCapture(pointer);
    }

    function onPointerMove(event: PointerEvent<HTMLDivElement>) {
        const action = gesture.current;
        if (!action || action.pointer !== event.pointerId) return;
        const dx = event.clientX - action.start.x;
        const dy = event.clientY - action.start.y;
        if (!dragged.current && Math.hypot(dx, dy) < 5) return;
        dragged.current = true;
        if (action.kind === 'pan') {
            setPanning(true);
            setView({ ...action.origin, x: action.origin.x + dx, y: action.origin.y + dy });
        } else {
            setDrag({
                id: action.id,
                position: {
                    x: action.origin.x + dx / view.scale,
                    y: action.origin.y + dy / view.scale,
                },
            });
        }
    }

    function finish(event: PointerEvent<HTMLDivElement>) {
        const action = gesture.current;
        if (!action || action.pointer !== event.pointerId) return;
        if (action.kind === 'move' && dragged.current && event.type === 'pointerup') {
            onMove(action.id, {
                x: action.origin.x + (event.clientX - action.start.x) / view.scale,
                y: action.origin.y + (event.clientY - action.start.y) / view.scale,
            });
        }
        gesture.current = null;
        if (!dragged.current) return;
        if (action.kind === 'move') setDrag(null);
        else setPanning(false);
    }

    function onClickCapture(event: MouseEvent) {
        if (dragged.current && event.detail !== 0) {
            event.stopPropagation();
            event.preventDefault();
        }
    }

    function onKeyDown(event: KeyboardEvent) {
        const step = event.shiftKey ? 60 : 16;
        const dx = event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0;
        const dy = event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0;
        if (dx || dy) {
            const id = Number((event.target as HTMLElement).dataset.node);
            const node = nodes.get(id);
            if (node) onMove(id, { x: node.position.x + dx, y: node.position.y + dy });
            else setView((v) => ({ ...v, x: v.x - dx, y: v.y - dy }));
        } else if (event.key === '+' || event.key === '=') zoom(1.2);
        else if (event.key === '-') zoom(1 / 1.2);
        else if (event.key === '0') fit();
        else return;
        event.preventDefault();
    }

    const reveal = useCallback((position: Point) => {
        const element = surface.current;
        if (!element) return;
        const available = widthBesidePanel(element.clientWidth);
        if (available < NODE_WIDTH) return;
        setView((v) => {
            const right = v.x + (position.x + NODE_WIDTH / 2) * v.scale;
            return right <= available - 24 ? v : { ...v, x: available / 2 - position.x * v.scale };
        });
    }, []);

    return {
        surface,
        view,
        drag,
        panning,
        fit,
        zoom,
        reveal,
        events: {
            onPointerDown,
            onPointerMove,
            onPointerUp: finish,
            onPointerCancel: finish,
            onLostPointerCapture: finish,
            onClickCapture,
            onKeyDown,
        },
    };
}
