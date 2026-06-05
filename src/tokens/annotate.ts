import * as webidl2 from "webidl2";
import {
  annotateToken,
  findTokenIndex,
  type SourceBackedNode,
  type SourceTokenArray,
} from "./location.ts";
import type { Token } from "../types.ts";

export function sourceTokensFromTree(
  tree: webidl2.IDLRootType[],
): SourceTokenArray | undefined {
  for (const node of tree as SourceBackedNode[]) {
    if (Array.isArray(node.source)) {
      return node.source;
    }
  }
}

export function annotateTreeTokens(
  tree: webidl2.IDLRootType[],
  source: string,
): Token[] {
  const sourceTokens = sourceTokensFromTree(tree) ?? [];
  if (sourceTokens.length) {
    let cursor = 0;
    for (const token of sourceTokens) {
      const trivia = token.trivia ?? "";
      const value = token.value ?? "";

      let startOffset = cursor + trivia.length;
      let endOffset = startOffset + value.length;

      if (
        source.slice(cursor, startOffset) !== trivia ||
        source.slice(startOffset, endOffset) !== value
      ) {
        const recoveredOffset = findTokenIndex(token, source, cursor);
        startOffset = recoveredOffset;
        endOffset = startOffset + value.length;
      }

      annotateToken(token, source, startOffset, endOffset);
      cursor = Math.max(endOffset, cursor + trivia.length + value.length);
    }
  }
  return sourceTokens as Token[];
}
