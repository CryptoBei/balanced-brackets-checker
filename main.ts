// Balanced brackets checker.
//
// Reads the single file in /input and writes /output/<id>.out with one
// verdict per input line: "true" when the line's brackets () [] {} are
// balanced and properly nested, otherwise "false".
//
// Only the six ASCII bracket bytes count; every other byte is ignored
// (UTF-8 multibyte sequences never contain ASCII bytes, so scanning raw
// bytes is exact). A line ends at LF (0x0A) and nowhere else, so other
// separators (VT, FF, U+0085, U+2028, U+2029, NUL, BOM) stay part of
// their line. The stack is a plain array, so arbitrarily deep nesting
// cannot overflow the call stack.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const LF = 0x0a;
const OPEN_PAREN = 0x28; // (
const CLOSE_PAREN = 0x29; // )
const OPEN_BRACKET = 0x5b; // [
const CLOSE_BRACKET = 0x5d; // ]
const OPEN_BRACE = 0x7b; // {
const CLOSE_BRACE = 0x7d; // }

function solve(data: Buffer): string {
  const out: string[] = [];
  // Stack of expected closing bytes for the brackets currently open.
  let stack: number[] = [];
  let bad = false;

  for (let i = 0; i < data.length; i++) {
    const b = data[i];
    if (b === LF) {
      out.push(!bad && stack.length === 0 ? "true\n" : "false\n");
      stack = [];
      bad = false;
    } else if (bad) {
      // Line already unbalanced; only its LF matters now.
      continue;
    } else if (b === OPEN_PAREN) {
      stack.push(CLOSE_PAREN);
    } else if (b === OPEN_BRACKET) {
      stack.push(CLOSE_BRACKET);
    } else if (b === OPEN_BRACE) {
      stack.push(CLOSE_BRACE);
    } else if (b === CLOSE_PAREN || b === CLOSE_BRACKET || b === CLOSE_BRACE) {
      if (stack.length === 0 || stack[stack.length - 1] !== b) {
        bad = true;
      } else {
        stack.pop();
      }
    }
    // Every other byte is ignored entirely.
  }
  return out.join("");
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const files = readdirSync(inputDir).filter((f) => f.endsWith(".in"));
const name = files.length > 0 ? files[0] : readdirSync(inputDir)[0];
const id = name.endsWith(".in") ? name.slice(0, -3) : name;
const data = readFileSync(`${inputDir}/${name}`);
mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/${id}.out`, solve(data));
