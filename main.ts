// make.fun entry: JSON Cleanup Sprint
// Writes the judged artifact — the source of a Node.js 22 program that
// cleans a JSON array — to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR).
// Plain JavaScript syntax in a .ts file, standard library only, no deps.
const fs = require("node:fs");
const path = require("node:path");

// The solution program, exactly as the judge will read it.
const solution = `// First record per id wins; sort by ascending numeric id;
// print the JSON array, every field preserved. Node 22, stdlib only.
const fs = require("node:fs");

const records = JSON.parse(fs.readFileSync(0, "utf8"));

// One pass, first wins: later duplicates never overwrite it,
// even with different data.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}

// Numeric sort: negatives and large safe integers by value, not
// as strings; </> is exact where subtraction could overflow the
// safe-integer range.
const cleaned = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0
);

// Exactly the array, nothing else; [] stays [].
process.stdout.write(JSON.stringify(cleaned) + "\\n");
`;

// The gate accepts 1-1000 characters; fail loudly rather than
// ever writing an entry the judge would never see.
if (solution.length < 1 || solution.length > 1000) {
  throw new Error("entry text must be 1-1000 chars, got " + solution.length);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "entry.txt"), solution, "utf8");
