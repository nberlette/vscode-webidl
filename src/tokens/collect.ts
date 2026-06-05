import * as webidl2 from "webidl2";
import { isToken } from "../guards.ts";

export function collectTokens(tree: webidl2.IDLRootType[]): webidl2.Token[] {
  const seen = {
    tokens: new WeakSet<webidl2.Token>(),
    objects: new WeakSet<object>(),
  };
  const tokens: webidl2.Token[] = [];

  // deno-lint-ignore no-explicit-any
  (function visit(value: any): void {
    if (value && typeof value === "object" && !seen.objects.has(value)) {
      seen.objects.add(value);

      if (isToken(value)) {
        if (!seen.tokens.has(value)) {
          seen.tokens.add(value);
          tokens.push(value);
        }
      } else if (Array.isArray(value)) {
        if ("tokens" in value) visit(value.tokens);
        for (const item of value) visit(item);
      } else {
        const record = Object(value) as Record<string, unknown>;
        for (
          const key of [
            "tokens",
            "extAttrs",
            "members",
            "idlType",
            "arguments",
            "default",
            "value",
            "expression",
            "values",
            "rhs",
            "parent",
          ] as const
        ) key in record && visit(record[key]);

        for (const child of Object.values(record)) visit(child);
      }
    }
  })(tree);

  return tokens.sort((left, right) => left.index - right.index);
}
