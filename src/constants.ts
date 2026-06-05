/*!
 * @module vscode-webidl2
 * @description WebIDL2 Language Support for Visual Studio Code and similar
 * editors, including comprehensive syntax highlighting, native VSCode
 * formatting, and validation features.
 * @license MIT (https://nick.mit-license.org/2025)
 * @author Nicholas Berlette <https://github.com/nberlette>
 * @copyright 2025-2026 Nicholas Berlette et al. All rights reserved.
 */

/**
 * Represents the set of reserved keywords in the WebIDL grammar that can be
 * used as attribute names in certain contexts, such as within extended
 * attribute lists or as part of interface definitions.
 *
 * These keywords are defined by the WebIDL specification and are essential for
 * correctly parsing and formatting WebIDL documents.
 *
 * @see
 * @category Constants
 */
export const ATTRIBUTE_NAME_KEYWORDS = [
  "attribute",
  "callback",
  "const",
  "constructor",
  "deleter",
  "dictionary",
  "enum",
  "getter",
  "includes",
  "inherit",
  "interface",
  "iterable",
  "maplike",
  "namespace",
  "partial",
  "readonly",
  "setter",
  "setlike",
  "static",
  "stringifier",
  "typedef",
] as const;
