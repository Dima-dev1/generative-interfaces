/** The address of a question's screen. Safe for the browser. */
export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const address = (text: string) => `/ask/${slug(text)}`;
