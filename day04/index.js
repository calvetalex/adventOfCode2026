/**
 * Goal is to find the least amount of instructions needed to replace the '?' in a pattern
 * To do so, we must use :
 * - red (r)
 * - orange (o)
 * - yellow (y)
 * - green (g)
 * - blue (b)
 * - violet (v)
 * 
 * the colors are not always in the same order nor all used at each pattern
 */

const fs = require("fs")
const path = require("node:path")

const getInstructions = (filePath) => {
    try {
        const instructions = fs.readFileSync(path.resolve(filePath), "utf-8").trim();
        return instructions.split("\n").map(line => line.split(""));
    } catch (error) {
        console.error("Error reading map file:", error);
        return [];
    }
}

const findLeastInstructions = (instructions) => {
    let leastInstructions = 0;

    for (const instruction of instructions) {
        for (let patternSize = 1; patternSize <= instruction.length; patternSize++) {
            const slots = new Map();
            let isValidPattern = true;
            for (let i = 0; i < instruction.length; i++) {
                if (instruction[i] === "?")
                    continue;
                const slot = i % patternSize;
                const color = instruction[i];
                if (slots.has(slot) && slots.get(slot) !== color) {
                    isValidPattern = false;
                    break;
                }
                slots.set(slot, color);
            }
            if (isValidPattern) {
                leastInstructions += patternSize;
                break;
            }
        }
    }
    return leastInstructions;
}

(() => {
    const inputFilePath = process.argv[2];
    
    if (!inputFilePath) {
        console.error("Usage: node index.js <input-file-path>");
        process.exit(1);
    }
    const instructions = getInstructions(inputFilePath);
    console.log(`Instructions Rows: ${instructions.length}`);
    // part 1 use the input file as is
    const leastInstructions = findLeastInstructions(instructions);
    console.log(`Least instructions: ${leastInstructions}`);
    // part 2 use the input file as a single line
    const singleLineInstructions = [instructions.flat()];
    const singleLineLeastInstructions = findLeastInstructions(singleLineInstructions);
    console.log(`Least instructions (single line): ${singleLineLeastInstructions}`)
})()