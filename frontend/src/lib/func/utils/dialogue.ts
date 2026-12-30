import type { Dialogue, DialogueNode, DialogueEdge } from '../../model';
import type { DialogueGraph, DialoguePoint } from '../../model/dialogue';
import type { Point } from '../../model/card-graph';

export const dialogueSize = { width: 222, height: 108, top: 24 };
export const speakers = ['Без роли', 'Герой', 'NPC'] as const;

export function toPoint(raw: DialogueNode): DialoguePoint {
    const { speaker, kind } = raw;
    if (speaker !== 0 && speaker !== 1 && speaker !== 2) throw new Error('Неизвестный говорящий');
    if (kind === 1) return { ...raw, speaker, kind, outcome: '', choices: raw.choices ?? [] };
    if (kind === 2) return { ...raw, speaker, kind, choices: [] };
    throw new Error('Неизвестный тип реплики');
}

export function toGraph(raw: Dialogue): DialogueGraph {
    return { ...raw, nodes: (raw.nodes ?? []).map(toPoint) };
}

export function nextPosition(nodes: DialoguePoint[], parent?: DialoguePoint): Point {
    const x = parent ? parent.x + 370 : 0;
    for (let i = 0; ; i++) {
        const step = i === 0 ? 0 : Math.ceil(i / 2) * (i % 2 ? 1 : -1);
        const y = (parent?.y ?? 0) + step * 168;
        if (
            !nodes.some(
                (n) =>
                    Math.abs(n.x - x) < dialogueSize.width + 60 &&
                    Math.abs(n.y - y) < dialogueSize.height + 40,
            )
        )
            return { x, y };
    }
}

export function choiceIssue(choices: DialogueEdge[], sourceId: number, nodes: DialoguePoint[]): string {
    const labels = new Set<string>();
    for (const choice of choices) {
        const label = choice.label.trim().toLowerCase();
        if (!label) return 'Заполните текст каждого варианта';
        if (labels.has(label)) return 'У вариантов одной реплики должны быть разные названия';
        labels.add(label);
        if (sourceId === choice.targetId || !nodes.some((n) => n.id === choice.targetId))
            return 'Выберите другую реплику для перехода';
    }
    return '';
}

export function edgePath(a: Point, b: Point) {
    const dx = b.x - a.x,
        dy = b.y - a.y;
    const x = (a.x + b.x) / 2,
        y = (a.y + b.y) / 2;
    if (Math.abs(dx) > dialogueSize.width + 50) {
        const dir = Math.sign(dx);
        const start = a.x + dir * (dialogueSize.width / 2 + 9);
        const end = b.x - dir * (dialogueSize.width / 2 + 10);
        return { x, y, d: `M${start} ${a.y} C${x} ${a.y} ${x} ${b.y} ${end} ${b.y}` };
    }
    const dir = dy < 0 ? -1 : 1;
    const start = a.y + (dir * dialogueSize.height) / 2;
    const end = b.y - dir * (dialogueSize.height / 2 + 8);
    return { x, y, d: `M${a.x} ${start} C${a.x} ${y} ${b.x} ${y} ${b.x} ${end}` };
}
