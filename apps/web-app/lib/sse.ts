/**
 * Incremental parser for an OpenAI-style "data: {...}" server-sent-event stream.
 *
 * Network chunks can end in the middle of a line, so the incomplete tail is kept and joined
 * with the next chunk. Parsing each chunk on its own (the old code) failed on every split line
 * and silently dropped those tokens, which showed up as missing words in the chat.
 */
export function createSSEParser(onData: (data: unknown) => void) {
  let buffer = "";

  const handleLine = (raw: string) => {
    const line = raw.trim();
    if (!line.startsWith("data:")) return;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") return;
    try {
      onData(JSON.parse(payload));
    } catch {
      console.warn("Skipping malformed stream frame:", payload.slice(0, 120));
    }
  };

  return {
    /** Feed decoded text; complete lines are parsed, a trailing partial line waits for the next chunk. */
    push(text: string) {
      buffer += text;
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      lines.forEach(handleLine);
    },
    /** Call once the stream has ended, to parse a final line that had no trailing newline. */
    flush() {
      if (buffer) handleLine(buffer);
      buffer = "";
    },
  };
}

/** Pulls the text delta out of an OpenAI/Groq chat-completions stream frame. */
export function deltaText(data: unknown): string {
  const d = data as { choices?: { delta?: { content?: string } }[] };
  return d?.choices?.[0]?.delta?.content ?? "";
}
