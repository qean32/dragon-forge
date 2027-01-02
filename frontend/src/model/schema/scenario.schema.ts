import z from 'zod';

export const ScenarioTitle = z
    .string({
        error: (issue) =>
            issue.input === undefined ? 'Название сценария обязательно' : undefined,
    })
    .trim()
    .min(2, { message: 'Минимальная длина - 2' })
    .max(100, { message: 'Максимальная длина - 100' });

export const ScenarioDescription = z
    .string()
    .max(1000, { message: 'Максимальная длина - 1000' })
    .optional()
    .default('');

export const ScenarioSchema = z.object({
    title: ScenarioTitle,
    description: ScenarioDescription,
});

export type ScenarioFormSchema = z.infer<typeof ScenarioSchema>;
