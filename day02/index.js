/**
 * Goal is to find how many colors can be traveled by a robot that follows given pattern (track of colors):
 * - red (r)
 * - orange (o)
 * - yellow (y)
 * - green (g)
 * - blue (b)
 * - violet (v)
 * 
 * The robot always start at red. If it goes to a orange then he traveled 1 while going to the next red makes 6 steps.
 * So we have a cycle of rogbv (012345)
 * 
 * which means we can cycle through the colors doing:
 * (targetColor - currentColor + 6) % 6
 * 
 * Then we handle a 0 step as a full cycle (6 steps) so final formula is:
 * (targetColor - currentColor + 6) % 6 || 6
 * 
 * The instructions are given in a input file while the track is only the repeating cycle of colors.
 */

const fs = require("fs");
const path = require("node:path");
const colors = "roygbv";

const getInstructions = (input) => {
    try {
        const instructions = fs.readFileSync(path.resolve(input), "utf-8").trim();
        return instructions.split("");
    } catch (error) {
        throw new Error(`Unable to read or parse "${input}": ${error.message}`);
    }
}

const getDistance = (instructions) => {
    let currentPosition = 0;
    let distance = 0;

    for (const instruction of instructions) {
        const nextPosition = colors.indexOf(instruction);
        if (nextPosition === -1) {
            throw new Error(`Invalid color instruction: "${instruction}"`);
        }

        const steps = (nextPosition - currentPosition + 6) % 6 || 6;
        distance += steps;
        currentPosition = nextPosition;
    }

    return distance;
}

/**
 * Part1 is classic usage, the input is read as is and follow the pattern of colors defined for the track.
 */
const part1 = (inputPath) => {
    try {
        const instructions = getInstructions(inputPath);
        const distance = getDistance(instructions);
        console.log(`Part 1 distance: ${distance}`);
    } catch (error) {
        console.error(`Unable to read or parse "${inputPath}": ${error.message}`);
        process.exit(1);
    }
}

/**
 * Part2 is an expended version where the instructions can be rearranged to get the maximum distance.
 */
const part2 = (inputPath) => {
    try {
        const remainingInstructions = getInstructions(inputPath);
        // Rearrange instructions to maximize distance
        let currentPosition = 0;
        let distance = 0;

        while (remainingInstructions.length > 0) {
            let bestInstructionIndex = 0;
            let bestPosition = 0;
            let bestDistance = -1;

            for (let i = 0; i < remainingInstructions.length; i++) {
                const nextPosition = colors.indexOf(remainingInstructions[i]);
                if (nextPosition === -1) {
                    throw new Error(`Invalid color instruction: "${remainingInstructions[i]}"`);
                }

                const steps = (nextPosition - currentPosition + 6) % 6 || 6;
                if (steps > bestDistance) {
                    bestInstructionIndex = i;
                    bestPosition = nextPosition;
                    bestDistance = steps;
                }
            }

            remainingInstructions.splice(bestInstructionIndex, 1);
            currentPosition = bestPosition;
            distance += bestDistance;
        }

        console.log(`Part 2 distance: ${distance}`);
    } catch (error) {
        console.error(`Unable to read or parse "${inputPath}": ${error.message}`);
        process.exit(1);
    }
}

(() => {
    const inputPath = process.argv[2];

    if (!inputPath) {
        console.error("Usage: node index.js <input-file-path>");
        process.exit(1);
    }

    part1(inputPath);
    part2(inputPath);
})()

