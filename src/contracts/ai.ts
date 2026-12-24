import { DIAGRAMS, type DiagramName } from './scene.ts';

/** What the model may choose. It never supplies numbers; code fills the slots. */
export type AiReply =
  | { answerable: false }
  | { answerable: true; diagram: DiagramName; lit: string[]; sentence: string };

export const AI_REPLY_SCHEMA = {
  type: 'object',
  properties: {
    answerable: { type: 'boolean' },
    diagram: { type: 'string', enum: DIAGRAMS },
    lit: { type: 'array', items: { type: 'string' } },
    sentence: { type: 'string' },
  },
  required: ['answerable'],
  additionalProperties: false,
} as const;

export const QUESTION_MAX_LENGTH = 200;
