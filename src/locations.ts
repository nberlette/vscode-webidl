export interface SourceLocationLike {
  line: number;
  column: number;
  offset: number;
}

/**
 * Represents a single location in a WebIDL source file by its 0-based line and
 * column numbers as well as the absolute character offset from the start of
 * the file. For a user-facing display of the location, the line and column
 * numbers can be converted to 1-based values, which is what the interface
 * {@linkcode DisplayLocation} extends this type with.
 *
 * @category Types
 */
export class SourceLocation {
  static fromOffset(offset: number, source: string): SourceLocation {
    let line = 0, column = 0;
    for (let i = 0; i < offset && i < source.length; i++) {
      const char = source[i];
      if (char === "\n" || char === "\r") {
        line += 1;
        column = 0;
        // Skip the next character since it's part of the \r\n sequence
        if (char === "\r" && source[i + 1] === "\n") i++;
      } else {
        column += 1;
      }
    }

    return new SourceLocation(line, column, offset);
  }

  static from(location: SourceLocationLike): SourceLocation;
  static from(line: number, column: number, offset: number): SourceLocation;
  static from(
    arg1: SourceLocationLike | number,
    arg2?: number,
    arg3?: number,
  ): SourceLocation {
    if (arguments.length === 1) {
      if (SourceLocation.isSourceLocationLike(arg1)) {
        return new SourceLocation(arg1.line, arg1.column, arg1.offset);
      } else {
        throw new TypeError(
          "Invalid argument: expected a SourceLocation-like object",
        );
      }
    } else if (arguments.length === 3) {
      if (
        typeof arg1 === "number" && typeof arg2 === "number" &&
        typeof arg3 === "number"
      ) {
        return new SourceLocation(arg1, arg2, arg3);
      } else {
        throw new TypeError(
          "Invalid arguments: expected line, column, and offset as numbers",
        );
      }
    } else {
      throw new TypeError(
        "Invalid number of arguments: expected either a SourceLocation or line, column, and offset",
      );
    }
  }

  static isSourceLocation(value: unknown): value is SourceLocation {
    if (!value || typeof value !== "object") return false;
    return #line in value && #column in value && #offset in value;
  }

  static isSourceLocationLike(value: unknown): value is SourceLocationLike {
    const obj = Object(value || {});
    return typeof obj.line === "number" && typeof obj.column === "number" &&
      typeof obj.offset === "number";
  }

  #line = 0;
  #column = 0;
  #offset = 0;

  constructor(line: number, column: number, offset: number) {
    this.setLine(line).setColumn(column).setOffset(offset);
  }

  get line(): number {
    return this.#line;
  }

  get column(): number {
    return this.#column;
  }

  get offset(): number {
    return this.#offset;
  }

  get valid(): boolean {
    return this.line >= 0 && this.column >= 0 && this.offset >= 0;
  }

  set(value: SourceLocationLike): this;
  set(line: number, column: number, offset: number): this;
  set(
    arg1: SourceLocationLike | number,
    arg2?: number,
    arg3?: number,
  ): this {
    if (arguments.length === 1) {
      if (SourceLocation.isSourceLocation(arg1)) {
        return this.set(arg1.line, arg1.column, arg1.offset);
      } else if (SourceLocation.isSourceLocationLike(arg1)) {
        return this.set(arg1.line, arg1.column, arg1.offset);
      } else {
        throw new TypeError(
          "Invalid argument: expected a SourceLocation or SourceLocation-like object",
        );
      }
    } else if (arguments.length === 3) {
      if (
        typeof arg1 === "number" && typeof arg2 === "number" &&
        typeof arg3 === "number"
      ) {
        return this.setLine(arg1).setColumn(arg2).setOffset(arg3);
      } else {
        throw new TypeError(
          "Invalid arguments: expected line, column, and offset as numbers",
        );
      }
    } else {
      throw new TypeError(
        "Invalid number of arguments: expected either a SourceLocation or line, column, and offset",
      );
    }
  }

  setLine(value: number): this {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError("Line number must be a non-negative integer");
    }
    this.#line = value;
    return this;
  }

  setColumn(value: number): this {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError("Column number must be a non-negative integer");
    }
    this.#column = value;
    return this;
  }

  setOffset(value: number): this {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError("Offset must be a non-negative integer");
    }
    this.#offset = value;
    return this;
  }

  isDisplay(): this is DisplayLocation {
    return false;
  }

  getLine(): number {
    return this.line;
  }

  getColumn(): number {
    return this.column;
  }

  getOffset(): number {
    return this.offset;
  }

  equals(other: SourceLocation): boolean {
    return this.line === other.line && this.column === other.column &&
      this.offset === other.offset;
  }

  before(other: SourceLocation): boolean {
    return this.offset < other.offset;
  }

  after(other: SourceLocation): boolean {
    return this.offset > other.offset;
  }

  sameLine(other: SourceLocation): boolean {
    return this.line === other.line;
  }

  sameColumn(other: SourceLocation): boolean {
    return this.column === other.column;
  }

  inside(other: SourceRange): boolean {
    return this.offset > other.start.offset && this.offset < other.end.offset;
  }

  touches(other: SourceRange): boolean {
    return this.offset >= other.start.offset && this.offset <= other.end.offset;
  }

  clone(): SourceLocation {
    return new SourceLocation(this.line, this.column, this.offset);
  }

  hash(): number {
    let h = 0;

    // TODO: convert line, column, and offset to an integer that can be decoded back to the original values

    return h;
  }

  toJSON(): SourceLocationLike {
    return {
      line: this.line,
      column: this.column,
      offset: this.offset,
    };
  }

  toFragment(): string {
    return `L${this.getLine()}C${this.getColumn()}`;
  }

  toString(): string {
    return `${this.getLine()}:${this.getColumn()}`;
  }
}

export interface DisplayLocationLike extends SourceLocationLike {
  displayLine: number;
  displayColumn: number;
}

/**
 * Represents a location in a WebIDL source file with 1-based line and column
 * numbers for user-facing display purposes. This interface extends
 * {@linkcode SourceLocation} by adding `displayLine` and `displayColumn`
 * properties, which are derived from the 0-based `line` and `column` values.
 *
 * @category Types
 * @extends SourceLocation
 */
export class DisplayLocation extends SourceLocation {
  static fromLocation(location: SourceLocationLike): DisplayLocation {
    return new DisplayLocation(location.line, location.column, location.offset);
  }

  static override fromOffset(offset: number, source: string): DisplayLocation {
    const location = SourceLocation.fromOffset(offset, source);
    return DisplayLocation.fromLocation(location);
  }

  static override from(location: SourceLocationLike): DisplayLocation;
  static override from(
    line: number,
    column: number,
    offset: number,
  ): DisplayLocation;
  static override from(
    arg1: SourceLocationLike | number,
    arg2?: number,
    arg3?: number,
  ): DisplayLocation {
    if (arguments.length === 1) {
      if (SourceLocation.isSourceLocationLike(arg1)) {
        return DisplayLocation.fromLocation(arg1);
      } else {
        throw new TypeError("Invalid argument: expected a SourceLocation");
      }
    } else if (arguments.length === 3) {
      if (
        typeof arg1 === "number" && typeof arg2 === "number" &&
        typeof arg3 === "number"
      ) {
        return new DisplayLocation(arg1, arg2, arg3);
      } else {
        throw new TypeError(
          "Invalid arguments: expected line, column, and offset as numbers",
        );
      }
    } else {
      throw new TypeError(
        "Invalid number of arguments: expected either a SourceLocation or line, column, and offset",
      );
    }
  }

  override isDisplay(): this is DisplayLocation {
    return true;
  }

  get displayLine(): number {
    return this.line + 1;
  }

  set displayLine(value: number) {
    super.setLine(value - 1);
  }

  get displayColumn(): number {
    return this.column + 1;
  }

  set displayColumn(value: number) {
    super.setColumn(value - 1);
  }

  override toJSON(): DisplayLocationLike {
    return {
      line: this.line,
      column: this.column,
      offset: this.offset,
      displayLine: this.displayLine,
      displayColumn: this.displayColumn,
    };
  }

  override toFragment(): string {
    return `L${this.displayLine}C${this.displayColumn}`;
  }

  override toString(): string {
    return `${this.displayLine}:${this.displayColumn}`;
  }
}

export interface SourceRangeLike<
  T extends SourceLocationLike = SourceLocationLike,
> {
  start: T;
  end: T;
  width?: number;
  height?: number;
}

/**
 * Represents a contiguous range in a WebIDL source file, defined by a starting
 * and ending location. The `start` property is inclusive, while the `end`
 * property is exclusive, meaning that the range includes the character at the
 * `start` location but not the character at the `end` location.
 *
 * This interface also includes `width` and `height` properties to provide
 * additional information about the size of the range in terms of characters
 * and lines, which can be useful for display purposes when an explicit end
 * location is not available or when the range spans multiple lines.
 *
 * @category Types
 * @template {SourceLocationLike} [T=SourceLocationLike] The type of the `start` and
 * `end` properties, which must be a subtype of {@linkcode SourceLocationLike}.
 * This allows specialized location types like {@linkcode DisplayLocation} to
 * be used without requiring an entirely new range type to be created.
 */
export class SourceRange<T extends SourceLocation = SourceLocation> {
  /**
   * The starting location of the source range, inclusive. This is the
   * position of the first character of the range.
   */
  start: T;

  /**
   * The ending location of the source range, exclusive. This is the position
   * immediately after the last character of the range. Note that in some
   * cases, such as when the error is associated with a token rather than a
   * specific location, the end position may not be explicitly provided. In
   * such cases, the range can be inferred from the token's length or other
   * contextual information.
   */
  end: T;

  constructor(start: T, end: T) {
    this.start = start;
    this.end = end;
  }

  /**
   * The "width" of the source range in characters, which can be useful for
   * display purposes, especially if an explicit end location is unavailable
   * or if the diagnostic spans multiple lines.
   *
   * @remarks
   * The width is either calculated via a simple difference of the start and
   * end offsets when both are available, or is derived as a reduction of the
   * token lengths associated with the error.
   */
  get width(): number {
    return this.end.offset - this.start.offset;
  }

  /**
   * The "height" of the source range in lines, which can be useful for display
   * purposes, especially if an explicit end location is unavailable or if the
   * diagnostic spans multiple lines.
   *
   * @remarks
   * The height is calculated as the difference between the start and end line
   * numbers when both are available, or is derived from the number of line
   * breaks in the input text associated with the error.
   */
  get height(): number {
    return this.end.line - this.start.line;
  }

  get startOffset(): number {
    return this.start.offset;
  }

  get startLine(): number {
    return this.start.line;
  }

  get startColumn(): number {
    return this.start.column;
  }

  get endOffset(): number {
    return this.end.offset;
  }

  get endLine(): number {
    return this.end.line;
  }

  get endColumn(): number {
    return this.end.column;
  }

  get lineCount(): number {
    return this.endLine - this.startLine + 1;
  }

  get columnCount(): number {
    if (this.lineCount === 1) {
      return this.endColumn - this.startColumn;
    }
    return Math.max(this.startColumn, this.endColumn);
  }

  get length(): number {
    return this.endOffset - this.startOffset;
  }

  isEmpty(): boolean {
    return this.length === 0;
  }

  equals(other: SourceRange): boolean {
    return this.start.equals(other.start) && this.end.equals(other.end);
  }

  contains(other: SourceLocationLike | SourceRange): boolean {
    if (SourceLocation.isSourceLocationLike(other)) {
      return this.start.offset <= other.offset &&
        other.offset < this.end.offset;
    } else {
      return this.start.offset <= other.start.offset &&
        other.end.offset <= this.end.offset;
    }
  }

  inside(other: SourceRange): boolean {
    return this.start.offset > other.start.offset &&
      this.end.offset < other.end.offset;
  }

  within(other: SourceRange): boolean {
    return this.start.offset >= other.start.offset &&
      this.end.offset <= other.end.offset;
  }

  touches(other: SourceRange): boolean {
    return this.start.offset <= other.end.offset &&
      this.end.offset >= other.start.offset;
  }

  adjacent(other: SourceRange): boolean {
    return this.end.offset === other.start.offset ||
      this.start.offset === other.end.offset;
  }

  before(other: SourceRange): boolean {
    return this.end.offset < other.start.offset;
  }

  beforeInclusive(other: SourceRange): boolean {
    return this.end.offset <= other.end.offset;
  }

  after(other: SourceRange): boolean {
    return this.start.offset > other.end.offset;
  }

  afterInclusive(other: SourceRange): boolean {
    return this.start.offset >= other.end.offset;
  }

  overlaps(other: SourceRange): boolean {
    return this.start.offset < other.end.offset &&
      this.end.offset > other.start.offset;
  }

  intersects(other: SourceRange): boolean {
    return this.start.offset <= other.end.offset &&
      this.end.offset >= other.start.offset;
  }

  clone(): SourceRange {
    return new SourceRange(this.start.clone(), this.end.clone());
  }

  toJSON(): SourceRangeLike {
    return {
      start: this.start.toJSON(),
      end: this.end.toJSON(),
      width: this.width,
      height: this.height,
    };
  }

  toString(): string {
    return `[${this.start.toString()}, ${this.end.toString()}]`;
  }
}
