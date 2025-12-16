type JsonValue = string | number | boolean | null | JsonObject | JsonArray;

type JsonObject = { [key: string]: JsonValue };
type JsonArray = JsonValue[];

class JsonParser {
  private input: string;
  private index: number = 0;

  constructor(input: string) {
    this.input = input.trim();
  }

  parse(): JsonValue {
    this.index = 0;
    const value = this.parseValue();
    this.skipWhitespace();

    if (this.hasMoreCharacters()) {
      throw new Error(`Unexpected character at position ${this.index}: ${this.input[this.index]}`);
    }

    return value;
  }

  private parseValue(): JsonValue {
    debugger;
    this.skipWhitespace();

    const char = this.input[this.index];

    switch (char) {
      case '{':
        return this.parseObject();
      case '[':
        return this.parseArray();
      case '"':
        return this.parseString();
      case 't':
      case 'f':
        return this.parseBoolean();
      case 'n':
        return this.parseNull();
      case '-':
        return this.parseNumber();
      default:
        if (char >= '0' && char <= '9') {
          return this.parseNumber();
        }
        throw new Error(`Unexpected character at position ${this.index}: ${char}`);
    }
  }

  private parseObject(): JsonObject {
    const obj: JsonObject = {};

    this.expectChar('{');
    this.skipWhitespace();

    if (this.input[this.index] === '}') {
      this.index++;
      return obj;
    }

    while (true) {
      this.skipWhitespace();

      const key = this.parseString();
      if (typeof key !== 'string') {
        throw new Error(`Expected string key at position ${this.index}`);
      }

      this.skipWhitespace();
      this.expectChar(':');

      const value = this.parseValue();
      obj[key] = value;

      this.skipWhitespace();

      if (this.input[this.index] === '}') {
        this.index++;
        break;
      }

      this.expectChar(',');
    }

    return obj;
  }

  private parseArray(): JsonArray {
    const arr: JsonArray = [];

    this.expectChar('[');
    this.skipWhitespace();

    if (this.input[this.index] === ']') {
      this.index++;
      return arr;
    }

    while (true) {
      const value = this.parseValue();
      arr.push(value);

      this.skipWhitespace();

      if (this.input[this.index] === ']') {
        this.index++;
        break;
      }

      this.expectChar(',');
    }

    return arr;
  }

  private parseString(): string {
    this.expectChar('"');
    let result = '';

    while (this.hasMoreCharacters()) {
      const char = this.input[this.index++];

      if (char === '"') {
        return result;
      } else if (char === '\\') {
        const nextChar = this.input[this.index++];
        switch (nextChar) {
          case '"':
            result += '"';
            break;
          case '\\':
            result += '\\';
            break;
          case '/':
            result += '/';
            break;
          case 'b':
            result += '\b';
            break;
          case 'f':
            result += '\f';
            break;
          case 'n':
            result += '\n';
            break;
          case 'r':
            result += '\r';
            break;
          case 't':
            result += '\t';
            break;
          case 'u':
            const hex = this.input.substring(this.index, this.index + 4);
            this.index += 4;
            result += String.fromCharCode(parseInt(hex, 16));
            break;
          default:
            throw new Error(`Invalid escape sequence: \\${nextChar}`);
        }
      } else {
        result += char;
      }
    }

    throw new Error('Unterminated string');
  }

  private parseNumber(): number {
    let start = this.index;
    let isNegative = false;

    if (this.input[this.index] === '-') {
      isNegative = true;
      this.index++;
    }

    if (!this.hasMoreCharacters() || !this.isDigit(this.input[this.index])) {
      throw new Error(`Expected digit at position ${this.index}`);
    }

    if (this.input[this.index] === '0') {
      this.index++;
    } else {
      while (this.hasMoreCharacters() && this.isDigit(this.input[this.index])) {
        this.index++;
      }
    }

    if (this.hasMoreCharacters() && this.input[this.index] === '.') {
      this.index++;
      if (!this.isDigit(this.input[this.index])) {
        throw new Error(`Expected digit after decimal point at position ${this.index}`);
      }
      while (this.hasMoreCharacters() && this.isDigit(this.input[this.index])) {
        this.index++;
      }
    }

    if (
      this.hasMoreCharacters() &&
      (this.input[this.index] === 'e' || this.input[this.index] === 'E')
    ) {
      this.index++;
      if (this.input[this.index] === '+' || this.input[this.index] === '-') {
        this.index++;
      }
      if (!this.isDigit(this.input[this.index])) {
        throw new Error(`Expected digit in exponent at position ${this.index}`);
      }
      while (this.hasMoreCharacters() && this.isDigit(this.input[this.index])) {
        this.index++;
      }
    }

    const numStr = this.input.substring(start, this.index);
    const num = parseFloat(numStr);

    if (isNaN(num)) {
      throw new Error(`Invalid number: ${numStr}`);
    }

    return num;
  }

  private parseBoolean(): boolean {
    if (this.input.substring(this.index, this.index + 4) === 'true') {
      this.index += 4;
      return true;
    } else if (this.input.substring(this.index, this.index + 5) === 'false') {
      this.index += 5;
      return false;
    } else {
      throw new Error(`Expected boolean value at position ${this.index}`);
    }
  }

  private parseNull(): null {
    if (this.input.substring(this.index, this.index + 4) === 'null') {
      this.index += 4;
      return null;
    } else {
      throw new Error(`Expected null at position ${this.index}`);
    }
  }

  private skipWhitespace(): void {
    while (this.hasMoreCharacters() && this.isWhitespace(this.input[this.index])) {
      this.index++;
    }
  }

  private expectChar(char: string): void {
    if (!this.hasMoreCharacters() || this.input[this.index] !== char) {
      throw new Error(`Expected '${char}' at position ${this.index}`);
    }
    this.index++;
  }

  private isDigit(char: string): boolean {
    return char >= '0' && char <= '9';
  }

  private isWhitespace(char: string): boolean {
    return char === ' ' || char === '\t' || char === '\n' || char === '\r';
  }

  private hasMoreCharacters(): boolean {
    return this.index < this.input.length;
  }
}

export function parseJson(jsonString: string): JsonValue {
  const parser = new JsonParser(jsonString);
  return parser.parse();
}
