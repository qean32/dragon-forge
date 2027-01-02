import z from 'zod';

export const ChapterSchema = z.object({
    title: z.string().min(1),
});

export type ChapterFormSchema = z.infer<typeof ChapterSchema>;
