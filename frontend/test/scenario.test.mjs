import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChapterSchema } from '../src/model/schema/chapter.schema.ts';
import { ScenarioSchema } from '../src/model/schema/scenario.schema.ts';
import { chapterOrder, chapterCount, formatMarkdown, reviewDraft } from '../src/lib/func/utils/scenario.ts';

test('moving chapters returns a permutation and preserves the original rows', () => {
    const rows = [{ id: 7 }, { id: 8 }, { id: 1 }];
    assert.deepEqual(chapterOrder(rows, 8, -1), [8, 7, 1]);
    assert.deepEqual(chapterOrder(rows, 8, 1), [7, 1, 8]);
    for (const [id, delta] of [
        [7, -1],
        [1, 1],
        [9, 1],
    ])
        assert.deepEqual(chapterOrder(rows, id, delta), [7, 8, 1]);
    assert.deepEqual(rows, [{ id: 7 }, { id: 8 }, { id: 1 }]);
});

test('chapter totals use the correct Russian plural', () => {
    assert.deepEqual([0, 1, 3, 11, 14, 21, 24, 111].map(chapterCount), [
        '0 глав',
        '1 глава',
        '3 главы',
        '11 глав',
        '14 глав',
        '21 глава',
        '24 главы',
        '111 глав',
    ]);
});

test('inline formatting preserves Cyrillic selections and surrounding text', () => {
    const input = '🌊 Море сегодня';
    const start = input.indexOf('Море');
    const out = formatMarkdown(input, start, start + 4, 'bold');
    assert.equal(out.text, '🌊 **Море** сегодня');
    assert.equal(out.text.slice(out.start, out.end), 'Море');
    const link = formatMarkdown('', 0, 0, 'link');
    assert.equal(link.text, '[ссылка](https://)');
    assert.equal(link.text.slice(link.start, link.end), 'ссылка');
});

test('block formatting starts a new line and prefixes every selected line', () => {
    const input = 'Раздел:один\nдва';
    assert.equal(formatMarkdown(input, 7, input.length, 'list').text, 'Раздел:\n- один\n- два');
    assert.equal(formatMarkdown('a\nb', 0, 3, 'quote').text, '> a\n> b');
    assert.equal(formatMarkdown('', 0, 0, 'heading').text, '## Заголовок');
});

test('draft comparison keeps unsaved content, including an empty chapter', () => {
    assert.deepEqual(reviewDraft(undefined, 'server'), { text: 'server', conflict: false });
    const draft = { base: 'before', text: 'after' };
    assert.deepEqual(reviewDraft(draft, 'before'), { text: 'after', conflict: false });
    assert.deepEqual(reviewDraft(draft, 'after'), { text: 'after', conflict: false });
    assert.deepEqual(reviewDraft(draft, 'remote edit'), { text: 'after', conflict: true });
    assert.deepEqual(reviewDraft({ base: 'old', text: '' }, 'new'), { text: '', conflict: true });
});

test('scenario and chapter forms reject whitespace before making a request', () => {
    for (const schema of [ScenarioSchema, ChapterSchema]) {
        assert.equal(schema.safeParse({ title: '   ' }).success, false);
        assert.equal(schema.parse({ title: '  Пролог  ' }).title, 'Пролог');
    }
});
