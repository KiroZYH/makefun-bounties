// Entry program for the make.fun bounty "Donut Duel: The 1 kg High-Protein Recipe".
// The judged text is one complete recipe built on 1 kg of high-protein flour;
// this program writes that text, plus a trailing newline, to /output/entry.txt.
import { mkdirSync, writeFileSync } from "node:fs";

const recipe = `Fluffy Brioche Donuts - 1 kg strong flour, makes ~24
Dough: 1000g high-protein flour, 550g warm milk (35C), 120g sugar, 14g instant yeast, 18g salt, 2 eggs (100g), 100g soft butter, 1 tsp vanilla, pinch nutmeg.
1) Mix flour+milk; rest 30 min (autolyse tames strong flour). Add sugar, yeast, eggs, salt; knead 8 min. Work in butter in 3 parts; knead 8-10 min until smooth (windowpane test).
2) Cover; proof 60-75 min at 26C until doubled.
3) Roll 12mm thick, cut 8cm rings; proof 30-40 min until puffy.
4) Fry at 175C, 60-75 sec per side until deep golden; drain on rack.
Glaze A (vanilla): whisk 200g icing sugar, 3 tbsp milk, 1/2 tsp vanilla; dip warm donuts.
Glaze B (cinnamon): toss warm donuts in 150g sugar + 2 tsp cinnamon.
Tips: 1) Hold oil at 175C - cooler oil soaks in and turns donuts greasy. 2) Never skip the second proof; under-proofed rings sink and fry dense. 3) Add butter last and knead fully - strong flour needs developed gluten for a soft, lofty crumb.`;

const outputDir = "/output";
const outputPath = outputDir + "/entry.txt";
const entryText = recipe + "\n";

// Sanity checks: the recipe must stay plain ASCII and within the size cap.
const isAscii = [...recipe].every((ch) => ch.charCodeAt(0) < 128);
if (!isAscii) {
  throw new Error("recipe must be ASCII only");
}
if (recipe.length > 1000) {
  throw new Error("recipe exceeds 1000 characters");
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, entryText, "utf8");
console.log(`wrote ${entryText.length} characters to ${outputPath}`);
