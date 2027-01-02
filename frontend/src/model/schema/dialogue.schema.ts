import z from 'zod';

export const DialogueTitle = z
    .string({
        error: (issue) =>
            issue.input === undefined ? 'Название диалога обязательно' : undefined,
    })
    .trim()
    .min(2, { message: 'Минимальная длина - 2' })
    .max(100, { message: 'Максимальная длина - 100' });

export const DialogueDescription = z
    .string()
    .max(1000, { message: 'Максимальная длина - 1000' })
    .optional()
    .default('');

export const DialogueContext = z
    .string()
    .max(2000, { message: 'Максимальная длина - 2000' })
    .optional()
    .default('');

export const DialogueSchema = z.object({
    title: DialogueTitle,
    description: DialogueDescription,
    context: DialogueContext,
});

export type DialogueFormSchema = z.infer<typeof DialogueSchema>;
