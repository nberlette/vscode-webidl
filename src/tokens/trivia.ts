import * as webidl2 from "webidl2";
import { isAttributeNameKeyword } from "../guards.ts";
import { collectTokens } from "./collect.ts";

export function triviaForToken(
  token: webidl2.Token,
  previous: webidl2.Token | undefined,
  braces: number = 0,
  square: number = 0,
  parens: number = 0,
  indent: string = "    ",
): string {
  const whitespace = whitespaceForToken(
    token,
    previous,
    braces,
    square,
    parens,
  );
  const commentDepth = token.value === "}" ? braces + 1 : braces;
  const comments = formatCommentsFromTrivia(token.trivia, commentDepth);
  if (comments) {
    const beforeComments = whitespace.includes("\n") ? "\n" : whitespace;
    return `${beforeComments}${comments}${indent.repeat(braces)}`;
  }
  return whitespace;
}

export function whitespaceForToken(
  token: webidl2.Token,
  previous: webidl2.Token | undefined,
  depth: number = 0,
  square: number = 0,
  _parens: number = 0,
  indent: string = "    ",
): string {
  if (!token?.value || !previous?.value) return "";
  const indentedNewline = `\n${indent.repeat(depth)}`;
  if (token.value === "}") return indentedNewline;
  if ((token.value === "[" || token.value === "{") && previous.value === "=") {
    return " ";
  }
  // empty sequences/dicts/param-lists should not be split across lines
  if (["[]", "{}", "()"].includes(`${previous.value}${token.value}`)) {
    return "";
  }
  if (previous.value === ";" && depth === 0) return "\n\n";
  if (
    (previous.value === "]" && isAttributeNameKeyword(token.value)) ||
    previous.value === ";" || previous.value === "{"
  ) return indentedNewline;

  if (token.value === "[" && previous.value) return " ";
  if (
    [",", ";", "(", "[", "}", "]", ")", "<", ">", "?", "..."].includes(
      token.value,
    )
  ) {
    return "";
  }
  if (["(", "[", "<"].includes(previous.value)) return "";

  if (previous.value === "," && depth > 0 && token.type === "string") {
    return indentedNewline;
  }
  if (
    previous.value === "," ||
    previous.value === "..." ||
    previous.value === ":" ||
    token.value === ":" ||
    token.value === "{"
  ) {
    return " ";
  }
  if (token.value === "=" || previous.value === "=") {
    return square > 0 ? "" : " ";
  }
  return " ";
}

export function preserveFinalNewline(
  formatted: string,
  original: string,
): string {
  const withoutFinalNewline = formatted.trimEnd();
  if (!hasFinalNewline(original)) return withoutFinalNewline;
  return `${withoutFinalNewline}${detectLineEnding(original)}`;
}

export function detectLineEnding(text: string): "\r\n" | "\r" | "\n" {
  return text.match(/\r\n|\r|\n/)?.[0] as never || "\n";
}

export function hasFinalNewline(text: string): boolean {
  return /(?:\r\n|\r|\n)$/.test((text || "") + "");
}

export function formatCommentsFromTrivia(
  trivia: string | undefined,
  depth: number = 0,
  indent: string = "    ",
): string {
  if (!trivia || !/\/[/*]/.test(trivia)) return "";
  const comments = trivia.match(/\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g) ?? [];
  if (!comments.length) return "";
  return `${
    comments.map((comment) => {
      const normalized = comment.trimEnd();
      return `${indent.repeat(depth)}${normalized}`;
    }).join("\n")
  }\n`;
}

export function normalizeTokenTrivia(tree: webidl2.IDLRootType[]): void {
  const tokens = collectTokens(tree);
  let stache = 0, square = 0, parens = 0;

  let previous: webidl2.Token | undefined;

  for (const token of tokens) {
    const { value } = token;

    if (value === "}") stache -= 1;
    if (value === "]") square -= 1;
    if (value === ")") parens -= 1;

    token.trivia = triviaForToken(token, previous, stache, square);

    if (value === "{") stache += 1;
    if (value === "[") square += 1;
    if (value === "(") parens += 1;

    previous = token;
  }
}
