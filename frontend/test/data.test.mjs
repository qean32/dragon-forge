import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    calculateAttributes,
    evaluateFormula,
    parseAttributes,
    updateAttribute,
} from '../src/lib/func/utils/attributes.ts';
import { listAll, validateId } from '../src/service/base.service.ts';

test('formulas accept zero, repeated names and missing values', () => {
    const stats = [{ name: 'result', formula: 'damage + damage * (1 + bonus)' }];
    assert.deepEqual(calculateAttributes(stats, { damage: 10, bonus: 0 }), { result: 20 });
    assert.deepEqual(calculateAttributes(stats, { damage: 10 }), { result: null });
    assert.equal(evaluateFormula('1 / 0', {}), null);
    assert.equal(evaluateFormula('a +', { a: 0 }), null);
});

test('editing one numeric field preserves the rest of a compiled pattern', () => {
    const raw = JSON.stringify({ damage: 5, cost: 0, note: 'sword' });
    const edited = updateAttribute(raw, 'damage', ' -2,5 ');
    assert.deepEqual(JSON.parse(edited), { damage: -2.5, cost: 0, note: 'sword' });
    assert.deepEqual(parseAttributes(updateAttribute(edited, 'damage', '')), { damage: null, cost: 0 });
    assert.deepEqual(parseAttributes('broken'), {});
    assert.deepEqual(parseAttributes('[]'), {});
});

test('reference lists advance by the returned count even if the server caps pages', async () => {
    const rows = Array.from({ length: 211 }, (_, i) => i);
    const offsets = [];
    const result = await listAll(async ({ skip, take }) => {
        offsets.push(skip);
        return { data: rows.slice(skip, skip + Math.min(take, 90)), total: rows.length };
    });
    assert.deepEqual(offsets, [0, 90, 180]);
    assert.deepEqual(result, { data: rows, total: rows.length });
});

test('an empty response terminates pagination even when the reported count is stale', async () => {
    const result = await listAll(async () => ({ data: null, total: 5 }));
    assert.deepEqual(result.data, []);
});

test('service IDs must be finite and positive', () => {
    assert.equal(validateId(7), 7);
    for (const id of [NaN, Infinity, -1, 0]) assert.throws(() => validateId(id));
});
