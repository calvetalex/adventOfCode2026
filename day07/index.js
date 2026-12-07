/**
 * Goal is to find the coordinates X,Y of a given element
 * To do so, a list of instructions is provided in the input file
 * Each instruction describes a movement or action to determine the final coordinates of the element.
 */
const fs = require("fs");
const path = require("path");

const MVT_TYPE = {
    COORDINATES: "coordinates",
    DISPLACEMENT: "displacement",
    MIDPOINT: "midpoint"
};

const getInstructions = (filePath) => {
    try {
        const instructions = fs.readFileSync(path.resolve(filePath), "utf-8").trim();
        return instructions.split("\n").filter(Boolean);
    } catch (error) {
        console.error("Error reading map file:", error);
        return [];
    }
}

const parseInstructions = (lines) => {
    const instructions = new Map();

    for (const [index, line] of lines.entries()) {
        let name;
        let instruction;
        let match = line.match(/^([A-Z]+) is at (-?\d+),(-?\d+)$/);

        if (match) {
            name = match[1];
            instruction = {
                type: MVT_TYPE.COORDINATES,
                x: Number(match[2]),
                y: Number(match[3])
            };
        } else {
            match = line.match(/^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/);
            if (match) {
                name = match[1];
                instruction = {
                    type: MVT_TYPE.DISPLACEMENT,
                    dx: Number(match[2]),
                    dy: Number(match[3]),
                    origin: match[4]
                };
            } else {
                match = line.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/);
                if (match) {
                    name = match[1];
                    instruction = {
                        type: MVT_TYPE.MIDPOINT,
                        first: match[2],
                        second: match[3]
                    };
                }
            }
        }

        if (!instruction) {
            throw new Error(`Invalid instruction on line ${index + 1}: ${line}`);
        }
        if (!instructions.has(name)) {
            instructions.set(name, []);
        }
        instructions.get(name).push(instruction);
    }

    return instructions;
}

const applyDisplacement = ({ x, y }, dx, dy) => ({
    x: x + dx,
    y: y + dy
});

const getCoordinates = (name, instructions, visited, resolving = new Set()) => {
    if (visited.has(name)) return visited.get(name);
    if (resolving.has(name)) {
        throw new Error(`Circular dependency detected at ${name}`);
    }

    const definitions = instructions.get(name);
    if (!definitions) {
        throw new Error(`No instruction found for ${name}`);
    }

    resolving.add(name);

    try {
        let coordinates;

        for (const instruction of definitions) {
            let result;

            if (instruction.type === MVT_TYPE.COORDINATES) {
                result = { x: instruction.x, y: instruction.y };
            } else if (instruction.type === MVT_TYPE.DISPLACEMENT) {
                const origin = getCoordinates(
                    instruction.origin,
                    instructions,
                    visited,
                    resolving
                );
                result = applyDisplacement(origin, instruction.dx, instruction.dy);
            } else if (instruction.type === MVT_TYPE.MIDPOINT) {
                const first = getCoordinates(
                    instruction.first,
                    instructions,
                    visited,
                    resolving
                );
                const second = getCoordinates(
                    instruction.second,
                    instructions,
                    visited,
                    resolving
                );
                result = {
                    x: (first.x + second.x) / 2,
                    y: (first.y + second.y) / 2
                };
            }

            if (
                coordinates
                && (coordinates.x !== result.x || coordinates.y !== result.y)
            ) {
                throw new Error(`Conflicting instructions for ${name}`);
            }
            coordinates = result;
        }

        visited.set(name, coordinates);
        return coordinates;
    } finally {
        resolving.delete(name);
    }
}

(() => {
  const inputFilePath = process.argv[2];

  if (!inputFilePath) {
    console.error("Usage: node index.js <input-file-path>");
    process.exit(1);
  }

  try {
    const instructions = parseInstructions(getInstructions(inputFilePath));
    const visited = new Map();
    const shovelCoordinates = getCoordinates("SHOVEL", instructions, visited);
    const Xcoordinates = getCoordinates("X", instructions, visited);

    console.log(`Part1 (shovel):${shovelCoordinates.x},${shovelCoordinates.y}`);
    // part 2 aske to find X, but it depends on an unknown coordinate whcih breaks current implem.
    // not enough time in my planning to resolve the unknown coordinate for X and refacto
    //console.log(`Part2 (X):${Xcoordinates.x},${Xcoordinates.y}`);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
})()