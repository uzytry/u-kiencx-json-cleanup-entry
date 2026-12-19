# JSON Cleanup Sprint — make.fun entry

[![make.fun · u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/c/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/uzytry/u-kiencx-json-cleanup-entry/rank.svg)](https://make.fun/c/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/uzytry/u-kiencx-json-cleanup-entry/reward.svg)](https://make.fun/c/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

Entry for the make.fun bounty **JSON Cleanup Sprint: One Program, Perfect
Output**. `main.ts` (Node 22, standard library only, no dependencies) writes
one text to `/output/entry.txt`: the source code of a Node.js 22 program
that solves the cleanup task. That text is the judged artifact, so the
program below is kept short, plain, and obviously correct.

## The solution program

```js
// First record per id wins; sort by ascending numeric id;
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
process.stdout.write(JSON.stringify(cleaned) + "\n");
```

## Approach and correctness

- **Read once.** `fs.readFileSync(0, "utf8")` reads all of stdin
  synchronously; the input is guaranteed to be a valid JSON array, so a
  single `JSON.parse` is the whole input path — no streaming state machine,
  no partial-chunk bugs.
- **First record wins.** One pass over the array indexes records in a
  `Map` keyed by `id`, inserting only when the id is not already present
  (`has` check before `set`). A later duplicate — even one carrying
  different data — is therefore dropped and can never overwrite the first
  record. Using a `Map` (rather than a plain object) also avoids key
  coercion to strings and prototype-key surprises.
- **Every field preserved.** Records are stored and re-emitted as the exact
  objects `JSON.parse` produced; nothing is copied field-by-field, renamed,
  or dropped, so nested objects, arrays, `null`s, and extra fields survive
  untouched.
- **Numeric ascending sort.** The comparator compares ids with `<` / `>`
  instead of subtracting. Negatives and large ids therefore order by value
  (`-10 < -2 < 0 < 2 < 10`), never lexicographically as strings. Avoiding
  `a.id - b.id` also keeps the comparison exact at the extremes: the
  difference of two safe integers (e.g. `9007199254740991 -
  -9007199254740991`) leaves the safe-integer range, while `<` / `>` on the
  ids themselves is always exact.
- **Empty array.** `[]` parses to an empty array, the `Map` stays empty,
  and the program prints `[]`.
- **Output discipline.** Standard library only (`node:fs`), no logging, and
  stdout carries exactly the resulting JSON array plus a trailing newline.

## Complexity

- Time: O(n) to parse and index, O(m log m) to sort the `m ≤ n` surviving
  records — O(n log n) overall, with a single indexing pass and nothing
  quadratic.
- Space: O(n) for the parsed input and the id index.

## How to run and test

Generate the entry text (defaults to `/output/entry.txt`; override the
directory with `MAKEFUN_OUTPUT_DIR`):

```sh
MAKEFUN_OUTPUT_DIR=/tmp/json-out node main.ts
wc -c /tmp/json-out/entry.txt   # 796 bytes, inside the 1-1000 gate
```

Run the embedded solution itself against the tricky cases:

```sh
cp /tmp/json-out/entry.txt /tmp/solution.js

# Duplicates with different data (first wins), negatives, unsorted:
echo '[{"id":3,"v":"c"},{"id":-2,"v":"neg"},{"id":3,"v":"LATER"},{"id":0,"v":"zero"}]' \
  | node /tmp/solution.js
# [{"id":-2,"v":"neg"},{"id":0,"v":"zero"},{"id":3,"v":"c"}]

# Empty array:
echo '[]' | node /tmp/solution.js
# []

# Large safe integers and the string-sort trap (2 before 10):
echo '[{"id":9007199254740991},{"id":-9007199254740991},{"id":10},{"id":2}]' \
  | node /tmp/solution.js
# [{"id":-9007199254740991},{"id":2},{"id":10},{"id":9007199254740991}]

# Nested fields preserved:
echo '[{"id":2,"a":{"b":[1,{"c":null}],"d":true}},{"id":1,"n":1.5}]' \
  | node /tmp/solution.js
# [{"id":1,"n":1.5},{"id":2,"a":{"b":[1,{"c":null}],"d":true}}]
```

`main.ts` also guards the gate itself: it throws rather than writing an
entry text outside the 1–1000 character limit.

## License

MIT — see [LICENSE](LICENSE).
