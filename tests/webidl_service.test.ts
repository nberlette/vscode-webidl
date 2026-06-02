import { strict as assert } from "node:assert";
import { format, parse, validateIDL } from "../src/webidl_service.ts";

Deno.test("webidl_service parses a simple interface", () => {
  const idl = "interface Foo { };";
  const tree = parse(idl, "test.webidl");
  assert.ok(Array.isArray(tree));
  assert.equal(tree.length, 1);
  assert.ok("name" in tree[0]);
  assert.equal(tree[0].name, "Foo");
});

Deno.test("webidl_service applies autofixes and returns parseable IDL", () => {
  const idl = "interface Foo{attribute boolean bar;};";
  const formatted = format(idl, "test.webidl");
  assert.notEqual(formatted, idl);
  assert.equal(
    formatted,
    `[Exposed=Window]
interface Foo {
    attribute boolean bar;
};`,
  );
  assert.doesNotThrow(() => {
    parse(formatted, "test.webidl");
  });
});

Deno.test("webidl_service formatting is deterministic", () => {
  const messy =
    `[Exposed=(Window,Worker)] interface Foo:Bar{readonly attribute DOMString name;undefined doThing(optional long x,DOMString... y);};`;
  const formatted = format(messy, "test.webidl");
  assert.equal(format(formatted, "test.webidl"), formatted);
  assert.equal(
    formatted,
    `[Exposed=(Window, Worker)]
interface Foo : Bar {
    readonly attribute DOMString name;
    undefined doThing(optional long x, DOMString... y);
};`,
  );
});

Deno.test("webidl_service formats enums and dictionary defaults as parseable IDL", () => {
  const ugly =
    `enum E{"a","b"}; dictionary D{DOMString s="x"; boolean b=false; object? o=null; sequence<long> xs=[];};`;
  const formatted = format(ugly, "test.webidl");
  assert.doesNotThrow(() => {
    parse(formatted, "test.webidl");
  });
  assert.ok(formatted.includes(`\n    "a",`));
  assert.ok(formatted.includes(`\n    DOMString s = "x";`));
});

Deno.test("webidl_service preserves final newline when formatting", () => {
  const idl = "interface Foo{attribute boolean bar;};\n";
  const formatted = format(idl, "test.webidl");
  assert.ok(formatted.endsWith("\n"));
  assert.equal(format(idl.trimEnd(), "test.webidl").endsWith("\n"), false);
});

Deno.test("webidl_service preserves leading comments while formatting", () => {
  const idl = `// Interface docs
interface Foo{
// Member docs
attribute boolean bar;
// End docs
};`;
  const formatted = format(idl, "test.webidl");
  assert.equal(
    formatted,
    `// Interface docs
[Exposed=Window]
interface Foo {
    // Member docs
    attribute boolean bar;
    // End docs
};`,
  );
});

Deno.test("webidl_service validates semantic errors in attributes", () => {
  const idl = `[Exposed=*] interface Test { attribute sequence<long> data; };`;
  const results = validateIDL(idl, "test.webidl");
  assert.equal(results.length, 1);
  const [res] = results;
  assert.match(res.message, /\bAttributes cannot accept sequence types\./);
  // assert.ok(results.some((r) => r.ruleName === "require-exposed"));
});

Deno.test("webidl_service validates require-exposed rule", () => {
  const idl = `interface Test { attribute long x; };`;
  const results = validateIDL(idl, "test.webidl");
  assert.equal(results.length, 1);
  assert.equal(results[0].ruleName, "require-exposed");
});

Deno.test("webidl_service enriches validation tokens with source ranges", () => {
  const idl = `[Exposed=Window]
interface Test {
  attribute sequence<long> data;
};`;
  const results = validateIDL(idl, "test.webidl");
  const result = results.find((r) => r.ruleName === "attr-invalid-type");
  assert.ok(result);

  const enriched = result as typeof result & {
    start: { line: number; column: number; offset: number };
    end: { line: number; column: number; offset: number };
  };
  assert.equal(enriched.start.line, 2);
  assert.equal(enriched.start.column, 27);
  assert.equal(enriched.end.line, 2);
  assert.equal(enriched.end.column, 31);

  const token = result.tokens[0] as typeof result.tokens[0] & {
    start: { line: number; column: number; offset: number };
    end: { line: number; column: number; offset: number };
  };
  assert.equal(token.value, "data");
  assert.deepEqual(token.start, enriched.start);
  assert.deepEqual(token.end, enriched.end);
});

Deno.test("webidl_service throws on syntax errors", () => {
  const idl = "callback Bad = undefined;";
  assert.throws(() => {
    parse(idl, "bad.webidl");
  });
});

Deno.test("webidl_service enriches syntax error location for repeated token text", () => {
  const idl = `[Exposed=*]
interface Foo {
  getter double? quota(d);
}`;

  let thrown: unknown;
  try {
    parse(idl, "bad.webidl");
  } catch (error) {
    thrown = error;
  }

  assert.ok(thrown);
  const enriched = thrown as {
    start?: { line: number; column: number; offset: number };
    end?: { line: number; column: number; offset: number };
    tokens?: Array<{
      value?: string;
      start?: { line: number; column: number; offset: number };
      end?: { line: number; column: number; offset: number };
    }>;
  };

  assert.ok(enriched.start && enriched.end);
  assert.equal(enriched.start?.line, 2);
  assert.equal(enriched.start?.column, 23);
  assert.equal(enriched.end?.line, 2);
  assert.equal(enriched.end?.column, 24);
});
