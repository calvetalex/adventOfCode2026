/**
 * Problem is to find all the permutation possible for given set of buttons
 * Goal is to find all the possible values reachable based on given limits 
 */

const fs = require("fs");
const path = require("path");
let buttons = [];
let applyButton = [];

const getInstructions = (filePath) => {
    try {
        const instructions = fs.readFileSync(path.resolve(filePath), "utf-8").trim();
        return instructions.split("\n").map(line => line.split(""));
    } catch (error) {
        console.error("Error reading map file:", error);
        return [];
    }
}

const parseButtons = (input) => {
    for (line of input) {
        const buttonRegex = /\[([^\]]+)\]/g;
        const matches = [...line.join("").matchAll(buttonRegex)];
        if (matches.length > 0) {
            return matches.map((m) => m[1]);
        }
    }
    return [];
}

const createButtonHandlers = (buttonDefinitions) => {
  return buttonDefinitions.map((btn) => {
    // Simple digit button: [A]
    if (/^\d+$/.test(btn)) {
      return (value) => (value === "0" ? btn : value + btn);
    }
    // Multiply: [*A]
    if (btn.startsWith("*")) {
      const multiplier = parseInt(btn.slice(1));
      return (value) => String(parseInt(value) * multiplier);
    }
    // Divide: [/A]
    if (btn.startsWith("/")) {
      const divisor = parseInt(btn.slice(1));
      return (value) => String(Math.floor(parseInt(value) / divisor));
    }
    // Replace: [A->B]
    if (btn.includes("->")) {
      const [from, to] = btn.split("->");
      return (value) => value.replaceAll(from, to);
    }
    // Octal conversion: [oct]
    if (btn === "oct") {
      return (value) => parseInt(value).toString(8);
    }
    // Backspace: [bksp]
    if (btn === "bksp") {
      return (value) => {
        const str = value.toString();
        return str.length === 1 ? "0" : str.slice(0, -1);
      };
    }

    throw new Error(`Unknown button: ${btn}`);
  });
}

// https://en.wikipedia.org/wiki/Breadth-first_search
const breadthFirstSearch = (maxDepth) => {
  const reachable = new Set(["0"]);
  let currentLevel = new Set(["0"]);

  for (let press = 0; press < maxDepth; press++) {
    const nextLevel = new Set();

    for (const value of currentLevel) {
      for (let i = 0; i < applyButton.length; i++) {
        const newValue = applyButton[i](value);

        if (!reachable.has(newValue)) {
          reachable.add(newValue);
          nextLevel.add(newValue);
        }
      }
    }

    console.log(`Press ${press + 1}: Found ${nextLevel.size} new values (total: ${reachable.size})`);

    currentLevel = nextLevel;
    if (currentLevel.size === 0) break;
  }

  return reachable;
}

// explore tree limiting to reachable with at most 4 digits
// when a value is reachable, mark it as true in the reachable array
// this let us prevent from memory overflow in a Set
const exploreTree = () => {
  const reachable = new Array(10000).fill(false);
  reachable[0] = true;
  let frontier = new Set([0]);

  while (frontier.size > 0) {
    const newFrontier = new Set();

    for (const value of frontier) {
      for (let i = 0; i < applyButton.length; i++) {
        const result = parseInt(applyButton[i](value.toString()));

        if (result <= 9999 && !reachable[result]) {
          reachable[result] = true;
          newFrontier.add(result);
        }
      }
    }

    console.log(`Frontier size: ${frontier.size} -> ${newFrontier.size}`);
    frontier = newFrontier;
  }

  return reachable;
}

const filterReachable = (reachableArray) => {
  const filtered = [];
  for (let i = 0; i < reachableArray.length; i++) {
    if (reachableArray[i]) {
      filtered.push(i);
    }
  }
  return filtered;
}

const sumValues = (values) => {
  return values.reduce((acc, val) => acc + val, 0);
}

const part1 = (reachable) => {
  const sortedValues = Array.from(reachable)
    .map(Number)
    .sort((a, b) => a - b);
  console.log(`Reachable values: ${sortedValues.length}`);

  const sum = sumValues(sortedValues);
  console.log(`Result: ${sum}`);
}

const part2 = (reachableArray) => {
  const filtered = filterReachable(reachableArray);
  const sum = sumValues(filtered);

  console.log(`Total reachable values: ${filtered.length}`);
  console.log(`Result: ${sum}`);
}

(() => {
  const inputFilePath = process.argv[2];

  if (!inputFilePath) {
    console.error("Usage: node index.js <input-file-path>");
    process.exit(1);
  }

  try {
    const input = getInstructions(inputFilePath);

    buttons = parseButtons(input);
    console.log("Buttons found:", buttons);

    applyButton = createButtonHandlers(buttons);
    console.log(`Created ${applyButton.length} button handlers\n`);

    console.log("=== PART 1 ===");
    part1(breadthFirstSearch(3));

    console.log("=== PART 2 ===");
    part2(exploreTree());
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
})()