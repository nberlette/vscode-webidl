import * as webidl2 from "webidl2";
import { parse } from "./parse.ts";
import type { ValidationResult } from "./types.ts";
import { setValidationLocation } from "./tokens/location.ts";
import { normalizeTokenTrivia, preserveFinalNewline } from "./tokens/trivia.ts";

/**
 * Format WebIDL source code. This function parses the provided
 * string, applies any available autofixes exposed by the
 * underlying validator and then regenerates a canonical
 * representation from the AST. If parsing fails the
 * original input is returned untouched.
 *
 * @param idl      The WebIDL source code to format.
 * @param [source]   An optional filename used in diagnostic messages.
 * @returns        A formatted IDL string.
 */

export function format(
  idl: string,
  source: string = "<anonymous>",
  autofix: boolean = true,
): string {
  try {
    const tree = parse(idl, source);
    const results = webidl2.validate(tree) as ValidationResult[];
    for (const res of results) {
      setValidationLocation(res);
      if (autofix) res.autofix?.();
    }
    const normalizedTree = parse(webidl2.write(tree), source);
    normalizeTokenTrivia(normalizedTree);
    return preserveFinalNewline(webidl2.write(normalizedTree), idl);
  } catch {
    // Propagate original content on error; callers can
    // separately inspect syntax errors using parse().
    return idl;
  }
}
