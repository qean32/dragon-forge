import type { Dialogue, DialogueEdge, DialogueNode, DialogueDetails } from '@/model';
import type { Point } from './card-graph';

export type Speaker = 0 | 1 | 2;
type Line = Omit<DialogueNode, 'speaker' | 'kind' | 'choices' | 'outcome'> & { speaker: Speaker };
export type DialoguePoint = Line &
    ({ kind: 1; choices: DialogueEdge[]; outcome: '' } | { kind: 2; choices: []; outcome: string });
export type DialogueGraph = Omit<Dialogue, 'nodes'> & { nodes: DialoguePoint[] };
export type DialogueAction =
    | { type: 'details'; details: DialogueDetails }
    | { type: 'create'; node: DialoguePoint; parentId: number; label: string; start: boolean }
    | { type: 'edit'; node: DialoguePoint; start: boolean }
    | { type: 'move'; id: number; position: Point }
    | { type: 'removeNode'; id: number }
    | { type: 'edge'; edge: DialogueEdge }
    | { type: 'removeEdge'; id: number };

export type Editor =
    | { type: 'details' }
    | { type: 'node'; node?: DialoguePoint; parent?: DialoguePoint }
    | { type: 'edge'; edge?: DialogueEdge }
    | { type: 'preview' };
export type SaveAction = (action: DialogueAction) => Promise<void>;
