// Checks for data whose shape is not known.
export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const isText = (value: unknown): value is string => typeof value === 'string';

export const isNumber = (value: unknown): value is number => Number.isFinite(value);

export const isList = (value: unknown, item: (entry: unknown) => boolean): value is unknown[] =>
  Array.isArray(value) && value.every(item);
