import * as webidl2 from "webidl2";
import * as tokens from "./tokens.ts";
import { annotateErrorPosition } from "./tokens/location.ts";

/**
 * Parse a WebIDL string into an abstract syntax tree (AST). The
 * resulting AST can be passed to {@link format} or {@link validate}.
 *
 * @param idl      The WebIDL source code to parse.
 * @param source   An optional identifier used in error messages.
 * @throws Error   When the input contains syntax errors.
 */

export function parse(
  idl: string,
  source: string = "<anonymous>",
): webidl2.IDLRootType[] {
  try {
    const tree = webidl2.parse(idl, { sourceName: source });
    tokens.annotate(tree, idl);
    return tree;
  } catch (error) {
    annotateErrorPosition(error, idl);
    throw error;
  }
}
