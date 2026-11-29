/**
 * Turns any caught error into something safe to show a person. Messages we wrote for people
 * ("That code has expired.") pass through; anything that looks like it came from the database,
 * the network or the runtime ("Invalid `prisma.product.findMany()` invocation…", "Failed to
 * fetch", stack traces) is replaced by the plain fallback. Details still belong in the logs.
 */
const TECHNICAL =
  /prisma|invocation|database|postgres|\bsql\b|relation "|quota|P\d{4}\b|ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket|timed? ?out|Invariant|TypeError|ReferenceError|SyntaxError|Cannot read|undefined|null\b|NaN|Unexpected token|JSON|fetch failed|Failed to fetch|NetworkError|Load failed|ERR_|status code|\bat\s+\S+\s+\(|\.tsx?:\d|webpack|next[/\\]dist|stack|Minified|React error|digest/i;

export function publicErrorMessage(error: unknown, fallback: string): string {
  const message =
    error instanceof Error ? error.message : typeof error === 'string' ? error : (error as { message?: unknown })?.message;
  if (typeof message !== 'string') return fallback;
  const text = message.trim();
  if (!text || text.length > 200 || TECHNICAL.test(text)) return fallback;
  return text;
}
