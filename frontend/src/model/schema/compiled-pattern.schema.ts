import z from 'zod';

export const CompiledPatternSchema = z.object({
    AttributePatternId: z.coerce.number().int().positive(),
    attributes: z.string().optional(),
});

export type CompiledPatternFormSchema = z.infer<typeof CompiledPatternSchema>;
