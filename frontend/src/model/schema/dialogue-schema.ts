import z from 'zod';

export const SpeakerSchema = z.union([z.literal(0), z.literal(1), z.literal(2)]);

export const DialogueEdgeSchema = z.object({
    id: z.number().int(),
    sourceId: z.number().int(),
    targetId: z.number().int(),
    label: z.string(),
});

export const DialoguePointSchema = z.object({
    id: z.number().int(),
    kind: z.union([z.literal(1), z.literal(2)]),
    speaker: SpeakerSchema,
    text: z.string(),
    outcome: z.string(),
    x: z.number(),
    y: z.number(),
    choices: z.array(DialogueEdgeSchema),
});

export const DialogueDetailsSchema = z.object({
    title: z.string().trim().min(1, 'Введите название'),
    description: z.string(),
    context: z.string(),
});

export const DialogueGraphSchema = z.object({
    startId: z.number().int(),
    nodes: z.array(DialoguePointSchema),
});

export type DialogueEdgeFormSchema = z.infer<typeof DialogueEdgeSchema>;
export type DialoguePointFormSchema = z.infer<typeof DialoguePointSchema>;
export type DialogueDetailsFormSchema = z.infer<typeof DialogueDetailsSchema>;
export type DialogueGraphFormSchema = z.infer<typeof DialogueGraphSchema>;

export const NodeFormSchema = DialoguePointSchema.extend({
    label: z.string(),
    start: z.boolean().optional(),
});
export type NodeFormSchemaType = z.infer<typeof NodeFormSchema>;
