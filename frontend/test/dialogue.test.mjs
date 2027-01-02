import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NodeFormSchema } from '../src/model/schema/dialogue-schema.ts';
import { DialogueSchema } from '../src/model/schema/dialogue.schema.ts';
import {
    toGraph,
    toPoint,
    nextPosition,
    edgePath,
    choiceIssue,
    dialogueSize,
} from '../src/lib/func/utils/dialogue.ts';
import { fitGraph, gridStyle } from '../src/lib/func/utils/card-graph.ts';

const line = (id, x = 0, y = 0) =>
    toPoint({ id, speaker: 2, kind: 1, text: 'Hello', outcome: '', choices: null, x, y });
const edge = (label, targetId = 2) => ({ id: 0, sourceId: 1, targetId, label });

test('nullable Wails arrays and discriminants have predictable domain types', () => {
    assert.deepEqual(toGraph({ nodes: null }).nodes, []);
    const point = line(1);
    assert.deepEqual(point.choices, []);
    assert.deepEqual(toPoint({ ...point, kind: 2, outcome: 'end' }).outcome, 'end');
    assert.throws(() => toPoint({ ...point, speaker: 4 }));
    assert.throws(() => toPoint({ ...point, kind: 0 }));
});

test('branches avoid existing nodes and retain user positions', () => {
    const parent = line(1, -130, 20);
    const nodes = [parent];
    for (let i = 2; i <= 10; i++) {
        const { x, y } = nextPosition(nodes, parent);
        assert.ok(x > parent.x);
        assert.ok(nodes.every((n) => n.x !== x || Math.abs(n.y - y) > dialogueSize.height));
        nodes.push(line(i, x, y));
    }
    assert.equal(parent.x, -130);
    assert.equal(parent.y, 20);
});

test('unique answers can converge but cannot target themselves or unknown points', () => {
    const nodes = [line(1), line(2)];
    assert.equal(choiceIssue([edge('yes'), edge('later')], 1, nodes), '');
    for (const bad of [[edge('  ')], [edge('self', 1)], [edge('missing', 3)], [edge('Да'), edge(' да ')]]) {
        assert.ok(choiceIssue(bad, 1, nodes));
    }
});

test('backward and vertical transitions remain finite during drag', () => {
    const start = line(1, 100, 100);
    for (const end of [line(2, -300, 100), line(3, 100, 380), line(4, 100, 100)]) {
        const { x, y, d } = edgePath(start, end);
        assert.equal(x, (start.x + end.x) / 2);
        assert.equal(y, (start.y + end.y) / 2);
        assert.doesNotMatch(d, /NaN|Infinity/);
    }
});

test('dialogue bounds and lattice use the same world transformation', () => {
    const points = [line(1), line(2, 740, 260)];
    const nodes = new Map(points.map((n) => [n.id, { position: n }]));
    const view = fitGraph(nodes, 936, 547, dialogueSize);
    for (const n of points) {
        const x = view.x + n.x * view.scale,
            y = view.y + n.y * view.scale;
        assert.ok(x >= 111 * view.scale && x <= 936 - 111 * view.scale);
        assert.ok(y >= 54 * view.scale && y <= 547 - 54 * view.scale);
    }
    assert.deepEqual(gridStyle({ x: 15, y: 25, scale: 0.5 }), {
        backgroundSize: '14px 14px',
        backgroundPosition: '8px 18px',
    });
});

test('editing a point preserves zero coordinates, the start flag and outgoing choices', () => {
    const point = { ...line(1), choices: [edge('Продолжить')], start: true, label: '' };
    assert.deepEqual(NodeFormSchema.parse(point), point);
    assert.equal(NodeFormSchema.safeParse({ ...point, text: '   ' }).success, false);
});

test('dialogue settings keep context when the title changes', () => {
    const details = { title: ' Встреча ', description: 'Город', context: 'После заката' };
    assert.deepEqual(DialogueSchema.parse(details), { ...details, title: 'Встреча' });
    assert.equal(DialogueSchema.safeParse({ title: '   ' }).success, false);
});
