import { QUESTION_MAX_LENGTH } from '../contracts/ai.ts';

/** A plain form, so it works with the keyboard alone and before any script. */
export function AskBox() {
  return (
    <form className="ask" action="/ask">
      <input
        name="q"
        aria-label="Your question"
        maxLength={QUESTION_MAX_LENGTH}
        required
        autoComplete="off"
      />
    </form>
  );
}
