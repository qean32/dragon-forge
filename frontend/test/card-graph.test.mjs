import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    edgesOf,
    expandGraph,
    fitGraph,
    MAX_SCALE,
    MIN_SCALE,
    NODE_HEIGHT,
    NODE_WIDTH,
    relationError,
    zoomAt,
} from '../src/lib/func/utils/card-graph.ts';

const card = (id, ...ids) => ({ id, related: ids.map((id) => ({ id })) });
const root = expandGraph(new Map(), card(1, 2, 3, 4));

test('expansion preserves positions and collapses reverse and cyclic links', () => {
    const moved = new Map(root);
    moved.set(2, { ...root.get(2), position: { x: 900, y: 120 } });
    const updated = expandGraph(moved, card(2, 1, 3, 3, 2, 5));
    assert.equal(updated.size, 5);
    assert.deepEqual(updated.get(2).position, { x: 900, y: 120 });
    assert.equal(updated.get(2).expanded, true);
    assert.equal(moved.get(2).expanded, false);
    assert.equal(updated.get(1), root.get(1));
    assert.equal(updated.get(5).expanded, false);
    assert.deepEqual(
        edgesOf(updated).map((e) => [e.from, e.to]),
        [
            [1, 2],
            [1, 3],
            [1, 4],
            [2, 3],
            [2, 5],
        ],
    );
});

test('server response adds a node and replaces only the source links', () => {
    const updated = expandGraph(root, card(1, 2, 4, 5));
    assert.equal(updated.get(2), root.get(2));
    assert.equal(updated.get(5).card.id, 5);
    assert.deepEqual(
        edgesOf(updated).map((e) => e.to),
        [2, 4, 5],
    );
    assert.deepEqual(
        edgesOf(root).map((e) => e.to),
        [2, 3, 4],
    );
});

test('rejects invalid endpoints and duplicate pairs but accepts new catalog targets', () => {
    for (const [a, b] of [
        [1, 1],
        [1, 2],
        [2, 1],
        [99, 1],
        [1, 0],
        [1, NaN],
        [1, 1.3],
        [1, 2 ** 31],
    ]) {
        assert.ok(relationError(root, a, b));
    }
    assert.equal(relationError(root, 1, 99), null);
    assert.equal(relationError(root, 2, 3), null);
});

test('fit contains the cards and crown, initial layout has no overlapping nodes', () => {
    for (const n of [0, 1, 2, 3, 7, 30]) {
        const nodes = expandGraph(new Map(), card(1, ...Array.from({ length: n }, (_, i) => i + 2)));
        const positions = Array.from(nodes.values(), (node) => node.position);
        const view = fitGraph(nodes, 976, 630);
        for (const [i, p] of positions.entries()) {
            const x = view.x + p.x * view.scale,
                y = view.y + p.y * view.scale;
            assert.ok(x >= (NODE_WIDTH / 2) * view.scale && x <= 976 - (NODE_WIDTH / 2) * view.scale);
            assert.ok(y >= (NODE_HEIGHT / 2 + 44) * view.scale && y <= 630 - (NODE_HEIGHT / 2) * view.scale);
            for (const q of positions.slice(0, i)) {
                assert.ok(Math.abs(q.x - p.x) >= NODE_WIDTH || Math.abs(q.y - p.y) >= NODE_HEIGHT + 44);
            }
        }
    }
});

test('zoom clamps its scale while keeping the world point under the cursor', () => {
    const start = { x: -40, y: 80, scale: 0.5 };
    const cursor = { x: 270, y: 110 };
    for (const [requested, expected] of [
        [0, MIN_SCALE],
        [1, 1],
        [20, MAX_SCALE],
    ]) {
        const view = zoomAt(start, cursor, requested);
        assert.equal(view.scale, expected);
        for (const key of ['x', 'y']) {
            const world = (cursor[key] - start[key]) / start.scale;
            assert.ok(Math.abs(world * view.scale + view[key] - cursor[key]) < 1e-8);
        }
    }
});
