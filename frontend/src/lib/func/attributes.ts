import type { Attribute } from '@/model';

export type AttributesMap = Record<string, number | null>;

function readAttributes(raw: string | null | undefined): Record<string, unknown> {
    if (!raw) return {};
    try {
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            return Object.fromEntries(Object.entries(parsed));
        }
    } catch {
        return {};
    }
    return {};
}

export function parseAttributes(raw: string | null | undefined): AttributesMap {
    const entries = Object.entries(readAttributes(raw));
    return Object.fromEntries(
        entries.filter(
            (pair): pair is [string, number | null] => pair[1] === null || typeof pair[1] === 'number',
        ),
    );
}

// Сохраняем поля старых шаблонов, которые не отображаются в числовом редакторе.
export function mergeAttributes(raw: string | undefined, changes: AttributesMap): string {
    return JSON.stringify({ ...readAttributes(raw), ...changes });
}

/**
 * Вычисляет значение по арифметической формуле, подставляя значения переменных.
 * Формула может содержать имена атрибутов, числа, скобки и операторы + - * /.
 * Возвращает null, если не все переменные заданы или формула некорректна.
 */
export const evaluateFormula = (formula: string | null | undefined, values: AttributesMap): number | null => {
    if (!formula) return null;

    // Извлекаем все имена переменных из формулы
    const varNames = [...formula.matchAll(/[a-zA-Z_][a-zA-Z0-9_]*/g)].map((m) => m[0]);

    // Каждая переменная должна быть задана и не null
    for (const v of varNames) {
        if (values[v] === undefined || values[v] === null) return null;
    }

    // Подставляем значения переменных по цельным словам
    let expr = formula;
    for (const v of varNames) {
        expr = expr.replace(new RegExp(`\\b${v}\\b`, 'g'), String(values[v]));
    }

    // Разрешаем только цифры, пробелы, арифметику, скобки и точки
    if (!/^[\d\s+\-*/.()]+$/.test(expr)) return null;

    try {
        const result = new Function('return ' + expr)();
        return Number.isFinite(result) ? Number(result) : null;
    } catch {
        return null;
    }
};

export function calculateAttributes(stats: Attribute[], values: AttributesMap): AttributesMap {
    const computed: AttributesMap = {};
    for (const stat of stats) {
        if (stat.formula?.trim()) computed[stat.name] = evaluateFormula(stat.formula, values);
    }
    return computed;
}

export function updateAttribute(raw: string | undefined, key: string, input: string): string {
    const value = input.trim().replace(',', '.');
    const number = Number(value);
    return mergeAttributes(raw, { [key]: value && Number.isFinite(number) ? number : null });
}
