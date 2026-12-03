// Fridge Raid Breakfast: The $5 Student Recipe Contest
//
// Writes the entry recipe to <output dir>/entry.txt. The recipe is a fixed
// text: the same bytes come out on every run, with no clock, no randomness,
// no network and no input read.
import { chmodSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RECIPE_LINES: readonly string[] = [
  "Fridge-Raid Cheesy Veggie Scramble on Toast",
  "",
  "Serves 1. Ready in 10 minutes. About 34g protein.",
  "",
  "Ingredients:",
  "- 3 eggs",
  "- 100g frozen mixed veg (peas, corn, spinach)",
  "- 30g grated cheese",
  "- 1 thick slice of bread",
  "- 2 tbsp Greek yogurt",
  "- 1 tsp butter or oil",
  "- Pinch each: salt, black pepper, smoked paprika",
  "- Optional: chilli flakes or ketchup",
  "",
  "Steps:",
  "1. Toast the bread. Whisk the eggs with the salt, pepper and paprika.",
  "2. Melt the butter in a non-stick pan over medium heat. Add the frozen veg straight from the freezer and cook for 2 minutes, stirring, until hot and the pan is dry again.",
  "3. Pour in the eggs. Stir slowly, scraping the bottom, for about 2 minutes until just set but still soft and glossy.",
  "4. Off the heat, fold in the cheese so it melts through the eggs.",
  "5. Pile onto the toast, spoon the yogurt over the top, add chilli flakes or ketchup if you like, and eat straight away.",
  "",
  "Protein per serving: roughly 34g (eggs 19g, cheese 7g, bread 4g, yogurt 3g, veg 1g).",
];

function recipeText(): string {
  return RECIPE_LINES.join("\n");
}

// The gate wants UTF-8 text of 1 to 1000 characters, not only white space.
// Refuse to write anything else, so a bad edit fails here instead of at
// grading time.
function assertGateReady(text: string): void {
  if (text.trim() === "") {
    throw new Error("entry text is blank");
  }
  const chars = [...text].length;
  if (chars < 1 || chars > 1000) {
    throw new Error(`entry must be 1-1000 characters, this one is ${chars}`);
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    throw new Error("entry text does not round-trip as UTF-8");
  }
}

function confirmOnDisk(target: string, expected: string): void {
  if (readFileSync(target, "utf8") !== expected) {
    throw new Error("entry.txt on disk differs from the recipe text");
  }
}

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv !== undefined && fromEnv !== "" ? fromEnv : "/output";
}

function emit(dir: string, text: string): string {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  const staging = join(dir, ".entry.txt.part");
  writeFileSync(staging, text, { encoding: "utf8" });
  renameSync(staging, target);
  chmodSync(target, 0o644);
  return target;
}

function main(): void {
  const text = recipeText();
  assertGateReady(text);
  const target = emit(outputDir(), text);
  confirmOnDisk(target, text);
}

main();
