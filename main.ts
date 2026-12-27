import { readdirSync, readFileSync, writeFileSync } from "fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const data = readFileSync(inDir + "/" + name);

// Expected closer for each opener byte; 0 for non-openers.
const closerOf = new Uint8Array(128);
closerOf[40] = 41; // ( -> )
closerOf[91] = 93; // [ -> ]
closerOf[123] = 125; // { -> }

const out: string[] = [];
const stack: number[] = []; // expected closers, innermost last
let balanced = true;

for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b === 10) {
    // LF ends the line; only LF does.
    out.push(balanced && stack.length === 0 ? "true\n" : "false\n");
    stack.length = 0;
    balanced = true;
  } else if (b < 128 && closerOf[b] !== 0) {
    stack.push(closerOf[b]);
  } else if (b === 41 || b === 93 || b === 125) {
    if (stack.pop() !== b) balanced = false;
  }
  // Every other byte (including UTF-8 continuation bytes, NUL, BOM,
  // VT, FF and the UTF-8 forms of U+0085/U+2028/U+2029) is ignored.
}

writeFileSync(outDir + "/" + name.replace(/\.in$/, ".out"), out.join(""));
