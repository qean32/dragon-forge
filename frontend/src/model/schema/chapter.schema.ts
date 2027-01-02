import z from 'zod';

export const ChapterSchema = z.object({
    title: z.string().trim().min(1, 'Введите название главы').max(120),
});

export type ChapterFormSchema = z.infer<typeof ChapterSchema>;
