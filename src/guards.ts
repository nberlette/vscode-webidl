import type { AttributeNameKeyword, Token } from "./types.ts";
import { ATTRIBUTE_NAME_KEYWORDS } from "./constants.ts";

/**
 * Checks if a given value `it` is an {@linkcode AttributeNameKeyword}, a
 * specific set of reserved keywords in the WebIDL grammar that can be used as
 * attribute names in certain contexts.
 *
 * @see {@linkcode ATTRIBUTE_NAME_KEYWORDS} for the list of valid keywords.
 * @category Guards
 */
export function isAttributeNameKeyword(
  it: unknown,
): it is AttributeNameKeyword {
  return ATTRIBUTE_NAME_KEYWORDS.includes(it as AttributeNameKeyword);
}

/**
 * Checks if a given value `it` is a {@linkcode Token} object, which is a
 * fundamental unit of the WebIDL syntax tree, containing properties such as
 * `type`, `value`, `trivia`, `line`, and `index`.
 *
 * @category Guards
 */
export function isToken(it: unknown): it is Token {
  const token = Object(it || {});
  return typeof token.type === "string" &&
    typeof token.value === "string" &&
    typeof token.trivia === "string" &&
    typeof token.line === "number" &&
    typeof token.index === "number";
}

/**
 * Checks if a given token has a valid `index` property that falls within the
 * bounds of the provided source string. This is used to determine if the token
 * position information can be reliably used for tasks such as error reporting
 * or source code transformations.
 *
 * @param token The token to validate.
 * @param source The source string against which to validate the token's index.
 * @returns `true` if the token has a valid index, `false` otherwise.
 * @category Guards
 */
export function isValidTokenIndex(
  token: webidl2.Token,
  source: string,
): boolean {
  return Number.isInteger(token.index) && token.index >= 0 &&
    token.index <= source.length;
}
