import type { Card } from './index';

export type Point = { x: number; y: number };
export type Viewport = Point & { scale: number };
export type GraphNode = { card: Card; position: Point; expanded: boolean };
export type Graph = ReadonlyMap<number, GraphNode>;
export type GraphEdge = { from: number; to: number };
export type GraphMode =
    | { kind: 'explore' }
    | { kind: 'connect'; source: number }
    | { kind: 'saving'; source: number; target: number };
