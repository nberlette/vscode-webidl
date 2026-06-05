import * as webidl2 from "webidl2";
import type { Token, ValidationResult } from "../types.ts";
import {
  DisplayLocation,
  SourceLocation,
  type SourceLocationLike,
  SourceRange,
} from "../locations.ts";
import { isValidTokenIndex } from "../guards.ts";

export type SourceTokenArray = webidl2.Token[] & { name?: string };
export interface SourceBackedNode {
  source?: SourceTokenArray;
}

export function findTokenIndex(
  token: webidl2.Token,
  source: string,
  cursor: number,
): number {
  if (isValidTokenIndex(token, source)) {
    const index = token.index;
    if (!token.value) return index;

    const trivia = token.trivia ?? "";
    const withTrivia = index + trivia.length;

    if (
      source.slice(withTrivia, withTrivia + token.value.length) === token.value
    ) {
      return withTrivia;
    }
    if (source.slice(index, index + token.value.length) === token.value) {
      return index;
    }
  }

  if (!token.value) return source.length;
  const afterTrivia = cursor + (token.trivia?.length ?? 0);
  const exact = source.indexOf(token.value, afterTrivia);
  if (exact >= 0) return exact;
  const fallback = source.indexOf(token.value, cursor);
  return fallback >= 0 ? fallback : Math.min(afterTrivia, source.length);
}

export function annotateToken(
  token: webidl2.Token,
  source: string,
  startOffset: number,
  endOffset: number,
  displayLocation: true,
): Token<DisplayLocation>;
export function annotateToken(
  token: webidl2.Token,
  source: string,
  startOffset: number,
  endOffset: number,
  displayLocation?: false,
): Token<SourceLocation>;
export function annotateToken(
  token: webidl2.Token,
  source: string,
  startOffset: number,
  endOffset: number,
  display?: boolean,
): Token<SourceLocationLike> {
  const Location = display ? DisplayLocation : SourceLocation;
  const start = Location.fromOffset(startOffset, source);
  const end = Location.fromOffset(endOffset, source);
  const range = new SourceRange(start, end);
  return Object.assign(token, range.toJSON());
}

export function annotateErrorPosition(error: unknown, source: string): void {
  if (!error || typeof error !== "object") return;
  const candidate = error as Partial<ValidationResult>;
  const tokens = candidate.tokens;
  if (!Array.isArray(tokens)) return;

  let cursor = lineStartOffset(
    tokens[0]?.line ?? candidate.line ?? 1,
    source,
  );
  for (const token of tokens) {
    const startOffset = findTokenIndex(token, source, cursor);
    const endOffset = startOffset + (token.value?.length ?? 0);
    annotateToken(token, source, startOffset, endOffset);
    cursor = endOffset;
  }

  const inputOffset = findErrorInputOffset(candidate, source);
  if (typeof inputOffset === "number") {
    const width = Math.max(tokens[0]?.value?.length ?? 0, 1);
    const start = DisplayLocation.fromOffset(inputOffset, source);
    const end = DisplayLocation.fromOffset(
      Math.min(inputOffset + width, source.length),
      source,
    );
    Object.assign(candidate, new SourceRange(start, end).toJSON());
  }

  setValidationLocation(candidate as ValidationResult);
}

export function findErrorInputOffset(
  error: Partial<ValidationResult>,
  source: string,
): number | undefined {
  const lineStart = lineStartOffset(error.line ?? 1, source);
  const lineEnd = lineEndOffset(lineStart, source);
  const sourceLine = source.slice(lineStart, lineEnd);

  const fromContext = findContextCaretColumn(error.context, sourceLine);
  if (typeof fromContext === "number") {
    return lineStart + fromContext;
  }

  const inputLine = error.input?.split(/\r\n|\r|\n/, 1)[0] ?? "";
  if (!inputLine) return;

  const inlineOffset = sourceLine.indexOf(inputLine);
  if (inlineOffset >= 0) return lineStart + inlineOffset;

  const trimmed = inputLine.trimStart();
  if (trimmed && trimmed !== inputLine) {
    const trimmedOffset = sourceLine.indexOf(trimmed);
    if (trimmedOffset >= 0) return lineStart + trimmedOffset;
  }

  const globalOffset = source.indexOf(inputLine, lineStart);
  if (globalOffset >= 0) return globalOffset;
}

export function findContextCaretColumn(
  context: string | undefined,
  sourceLine: string,
): number | undefined {
  if (!context) return;

  const lines = context.split(/\r\n|\r|\n/);
  const caretLineIndex = lines.findIndex((line) => line.includes("^"));
  if (caretLineIndex <= 0) return;

  const caretLine = lines[caretLineIndex];
  const sourceExcerpt = lines[caretLineIndex - 1] ?? "";
  const caretColumn = caretLine.indexOf("^");
  if (caretColumn < 0) return;

  const excerptStart = sourceExcerpt ? sourceLine.indexOf(sourceExcerpt) : 0;

  if (excerptStart >= 0) {
    const offset = excerptStart + caretColumn;
    if (offset >= 0 && offset <= sourceLine.length) {
      return offset;
    }
  }

  if (caretColumn <= sourceLine.length) return caretColumn;
}

export function lineEndOffset(lineStart: number, source: string): number {
  for (let i = lineStart; i < source.length; i++) {
    if (source[i] === "\n" || source[i] === "\r") return i;
  }
  return source.length;
}

export function lineStartOffset(oneBasedLine: number, source: string): number {
  if (!Number.isFinite(oneBasedLine) || oneBasedLine <= 1) return 0;
  let line = 1;
  for (let i = 0, ch = source[i]; i < source.length; ch = source[++i]) {
    if (ch === "\n" || ch === "\r") {
      line += 1;
      if (ch === "\r" && source[i + 1] === "\n") i++;
      if (line === oneBasedLine) return i + 1;
    }
  }
  return source.length;
}

export function setValidationLocation(
  result: webidl2.WebIDLErrorData,
): ValidationResult {
  const { tokens } = result;
  const enriched = result as ValidationResult;
  if (
    enriched.start &&
    enriched.end &&
    typeof enriched.width === "number" &&
    typeof enriched.height === "number"
  ) {
    return enriched;
  }

  if (Array.isArray(tokens) && tokens.length > 0) {
    const token = tokens.find((token) =>
      ("value" in token && token.value) || hasRange(token)
    );
    if (token && hasRange(token)) {
      enriched.start = token.start;
      enriched.end = token.end;
      enriched.width = token.width;
      enriched.height = token.height;
    }
  }

  return enriched;
}

export function hasRange(token: webidl2.Token): token is Token {
  const candidate = token as Partial<Token>;
  return !!candidate.start && !!candidate.end &&
    typeof candidate.width === "number" &&
    typeof candidate.height === "number";
}
