/**
 * Goal is to find a password based on parameters
 * To expand the string containing the password, we must iterate until the string is long enough
 * To do so, for N iteration, we need to take the chars from string[N] and count N chars, reverse them and add them to the end of the string
 * Once the string is long enough, we can extract the password which is from chars at given position and given length
 */
const fs = require("fs");
const path = require("path");

const KEYWORDS = {
    SEED: "Seed",
    PASSWORD_START: "Password start",
    PASSWORD_LENGTH: "Password length"
}

const getInstructions = (filePath) => {
    try {
        const instructions = fs.readFileSync(path.resolve(filePath), "utf-8").trim();
        return instructions.split("\n").filter(Boolean);
    } catch (error) {
        console.error("Error reading map file:", error);
        return [];
    }
}

const parseInstructions = (instructions) => {
    const keywords = Object.values(KEYWORDS);

    return instructions.map((instruction) => {
        const parts = instruction.split(":");
        const key = parts[0].trim();
        const value = parts[1].trim();

        if (!keywords.includes(key)) throw new Error(`Unknown instruction key: ${key}`);
        return {
            key,
            value
        };
    });
};

const getAnySubstr = (seed, start, length) => {
    const seedLength = BigInt(seed.length);
    const firstPosition = BigInt(start);
    const substringLength = BigInt(length);

    /**
     * Trace a requested 1-based position backward through expansion steps until it reaches the seed:
     * 1. Find the first step whose expanded string contains the position.
     * 2. Map the position from that step's reversed appended block to its source position.
     * 3. Repeat until the position falls within the seed.
     *
     * For seedLength characters, the total length after step n is:
     *   seedLength + n * (n + 1) / 2
     * The length before step n is:
     *   previousLength = seedLength + (n - 1) * n / 2
     * For a 1-based position p in step n's appended block, its source position is:
     *   previousLength + 2 * n - p
     */
    const getCharAt = (requestedPosition) => {
        let position = requestedPosition;

        while (position > seedLength) {
            // Find the first step whose total length includes this 1-based position.
            let low = 0n;
            let high = position;

            while (low < high) {
                const step = (low + high) / 2n;
                // Each step appends its step number of characters.
                const expandedLength = seedLength + step * (step + 1n) / 2n;

                if (expandedLength >= position) {
                    high = step;
                } else {
                    low = step + 1n;
                }
            }

            const previousLength = seedLength + (low - 1n) * low / 2n;
            // The appended block reverses positions low..2*low-1, so map back to its source.
            position = previousLength + 2n * low - position;
        }

        // Convert the remaining 1-based seed position to a zero-based string index.
        return seed[Number(position - 1n)];
    };

    let result = "";
    for (let offset = 0n; offset < substringLength; offset++) {
        result += getCharAt(firstPosition + offset);
    }
    return result;
};

const buildPassword = (instructions, startOffset = 0n) => {
    const seedInstruction = instructions.find(inst => inst.key === KEYWORDS.SEED);
    const lengthInstruction = instructions.find(inst => inst.key === KEYWORDS.PASSWORD_LENGTH);
    const startInstruction = instructions.find(inst => inst.key === KEYWORDS.PASSWORD_START);

    if (!seedInstruction || !lengthInstruction || !startInstruction) throw new Error(`Missing instruction, must have Seed, Password start and Password length in instructions`);
    const start = BigInt(startInstruction.value) + startOffset;
    return getAnySubstr(seedInstruction.value, start, lengthInstruction.value);
}

(() => {
  const inputFilePath = process.argv[2];

  if (!inputFilePath) {
    console.error("Usage: node index.js <input-file-path>");
    process.exit(1);
  }

  try {
    const instructions = parseInstructions(getInstructions(inputFilePath));
    // part 1 - given input
    const password = buildPassword(instructions);
    console.log("Generated password:", password);
    // part 2 - given input but start as +100000000000000
    const updatedPassword = buildPassword(instructions, 100000000000000n);
    console.log("Generated password (part 2):", updatedPassword);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
})()