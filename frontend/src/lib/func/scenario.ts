import type { Chapter } from '../../model';

export function chapterOrder(chapters: Chapter[], id: number, offset: -1 | 1): number[] {
    const ids = chapters.map((ch) => ch.id);
    const index = ids.indexOf(id);
    const dest = index + offset;
    if (index >= 0 && dest >= 0 && dest < ids.length) [ids[index], ids[dest]] = [ids[dest], ids[index]];
    return ids;
}

export function chapterCount(n: number): string {
    const last = n % 10;
    const suffix =
        n % 100 >= 11 && n % 100 <= 14
            ? 'глав'
            : last === 1
              ? 'глава'
              : last >= 2 && last <= 4
                ? 'главы'
                : 'глав';
    return n + ' ' + suffix;
}

export type Format = 'heading' | 'bold' | 'italic' | 'list' | 'quote' | 'link';
const syntax: Record<Format, [string, string, string]> = {
    heading: ['## ', 'Заголовок', ''],
    bold: ['**', 'текст', '**'],
    italic: ['_', 'текст', '_'],
    list: ['- ', 'пункт', ''],
    quote: ['> ', 'цитата', ''],
    link: ['[', 'ссылка', '](https://)'],
};

export function formatMarkdown(text: string, from: number, to: number, format: Format) {
    const [prefix, sample, suffix] = syntax[format];
    const selection = text.slice(from, to) || sample;
    const block = format === 'heading' || format === 'list' || format === 'quote';
    const before = text.slice(0, from);
    const head = before + (block && before && !before.endsWith('\n') ? '\n' : '') + prefix;
    const body = block ? selection.split('\n').join('\n' + prefix) : selection;
    return {
        text: head + body + suffix + text.slice(to),
        start: head.length,
        end: head.length + body.length,
    };
}

export interface Draft {
    base: string;
    text: string;
}
export function reviewDraft(draft: Draft | undefined, markdown: string) {
    return {
        text: draft?.text ?? markdown,
        conflict: !!draft && draft.base !== markdown && draft.text !== markdown,
    };
}
