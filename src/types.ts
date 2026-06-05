import type { Token as WebIDLToken, WebIDLErrorData } from "webidl2";
import type { ATTRIBUTE_NAME_KEYWORDS } from "./constants.ts";
import type { SourceLocationLike, SourceRangeLike } from "./locations.ts";

export type * from "webidl2";

export * from "./locations.ts";

/**
 * Represents the specific set of reserved keywords in the WebIDL grammar that
 * can be used as attribute names in certain contexts. This type is defined as
 * a union of string literal types corresponding to the values in the
 * {@linkcode ATTRIBUTE_NAME_KEYWORDS} array, which includes keywords such as
 * "async", "attribute", "callback", "const", "constructor", etc.
 *
 * @see {@linkcode ATTRIBUTE_NAME_KEYWORDS} for the list of valid keywords.
 * @category Types
 */
export type AttributeNameKeyword = (typeof ATTRIBUTE_NAME_KEYWORDS)[number];

export type UnenrichedToken = WebIDLToken;

export interface Token<T extends SourceLocationLike = SourceLocationLike>
  extends UnenrichedToken, SourceRangeLike<T> {}

export interface ValidationResult<
  T extends SourceLocationLike = SourceLocationLike,
> extends WebIDLErrorData, Partial<SourceRangeLike<T>> {
  tokens: Token<T>[];
}
