/**
 * Goal is to find the middle light in a square grid given as input
 * A-B,C means light A is connected to lights B and C
 * 
 * Part2 is asking to add coordinates to the lights based on alignment targets
 * light 1 should be in 47,30
 * light 2 should be in 29,59
 * light3 should be in 56,35
 * Then we need to find the coordinates of light 2026
 */
const fs = require("fs");
const path = require("path");

const getInstructions = (filePath) => {
    try {
        const instructions = fs.readFileSync(path.resolve(filePath), "utf-8").trim();
        return instructions.split("\n").filter(Boolean);
    } catch (error) {
        console.error("Error reading map file:", error);
        return [];
    }
}

const buildGraph = (instructions) => {
    const graph = new Map();

    const addConnection = (lightA, lightB) => {
        if (!graph.has(lightA)) graph.set(lightA, new Set());
        if (!graph.has(lightB)) graph.set(lightB, new Set());

        graph.get(lightA).add(lightB);
        graph.get(lightB).add(lightA);
    };

    for (const instruction of instructions) {
        const [light, connections] = instruction.split("-");
        const connectedLights = connections?.split(",") ?? [];

        if (!light || connectedLights.some(connectedLight => !connectedLight)) {
            throw new Error(`Invalid instruction: ${instruction}`);
        }

        if (!graph.has(light)) graph.set(light, new Set());
        for (const connectedLight of connectedLights) {
            addConnection(light, connectedLight);
        }
    }

    return graph;
}

const bfs = (graph, start) => {
    const distances = new Map([[start, 0]]);
    const queue = [start];

    for (let index = 0; index < queue.length; index++) {
        const light = queue[index];

        for (const connectedLight of graph.get(light)) {
            if (distances.has(connectedLight)) continue;

            distances.set(connectedLight, distances.get(light) + 1);
            queue.push(connectedLight);
        }
    }

    return distances;
}

const identifyStartLights = (graph) => {
    const corners = [...graph.entries()]
        .filter(([, connections]) => connections.size === 2)
        .map(([light]) => light);

    if (corners.length !== 4) {
        throw new Error(`Expected 4 corners, found ${corners.length}`);
    }

    const sideLength = Math.sqrt(graph.size) - 1;
    const startA = corners[0];
    const distancesFromA = bfs(graph, startA);
    const startB = corners.find(corner =>
        corner !== startA && distancesFromA.get(corner) === sideLength
    );

    if (!startB) {
        throw new Error("Could not identify an adjacent corner");
    }

    return { startB, distancesFromA };
}

const buildCoordinates = (graph) => {
    const sideLength = Math.sqrt(graph.size) - 1;
    const { startB, distancesFromA } = identifyStartLights(graph);
    const distancesFromB = bfs(graph, startB);
    const coordinates = new Map();

    for (const light of graph.keys()) {
        const distanceFromA = distancesFromA.get(light);
        const distanceFromB = distancesFromB.get(light);
        const x = (distanceFromA - distanceFromB + sideLength) / 2;
        const y = distanceFromA - x;

        if (
            !Number.isInteger(x)
            || !Number.isInteger(y)
            || x < 0
            || x > sideLength
            || y < 0
            || y > sideLength
        ) {
            throw new Error(`Could not assign coordinates to light ${light}`);
        }

        coordinates.set(light, { x, y });
    }

    return coordinates;
}

const rotateAndFlipCoordinates = (coordinates, alignmentTargets) => {
    const transformations = [
        ({ x, y }) => ({ x, y }),
        ({ x, y }) => ({ x: -y, y: x }),
        ({ x, y }) => ({ x: -x, y: -y }),
        ({ x, y }) => ({ x: y, y: -x }),
        ({ x, y }) => ({ x: -x, y }),
        ({ x, y }) => ({ x: y, y: x }),
        ({ x, y }) => ({ x, y: -y }),
        ({ x, y }) => ({ x: -y, y: -x })
    ];

    for (const transform of transformations) {
        const transformedCoordinates = new Map(
            [...coordinates].map(([light, coordinate]) => [
                light,
                transform(coordinate)
            ])
        );
        const [firstLight] = Object.keys(alignmentTargets);
        const firstCoordinate = transformedCoordinates.get(firstLight);
        const firstTarget = alignmentTargets[firstLight];

        if (!firstCoordinate) {
            throw new Error(`Light ${firstLight} is missing from the grid`);
        }

        const offset = {
            x: firstTarget.x - firstCoordinate.x,
            y: firstTarget.y - firstCoordinate.y
        };
        const matchesTargets = Object.entries(alignmentTargets).every(
            ([light, target]) => {
                const coordinate = transformedCoordinates.get(light);
                return coordinate
                    && coordinate.x + offset.x === target.x
                    && coordinate.y + offset.y === target.y;
            }
        );

        if (matchesTargets) {
            return new Map(
                [...transformedCoordinates].map(([light, coordinate]) => [
                    light,
                    {
                        x: coordinate.x + offset.x,
                        y: coordinate.y + offset.y
                    }
                ])
            );
        }
    }

    throw new Error("No rotation or flip matches the alignment targets");
}

const part1 = (graph, gridSize) => {
    const { startB, distancesFromA } = identifyStartLights(graph);
    const distancesFromB = bfs(graph, startB);
    const distanceToMiddle = gridSize - 1;
    const middleLight = [...graph.keys()].find(light =>
        distancesFromA.get(light) === distanceToMiddle
        && distancesFromB.get(light) === distanceToMiddle
    );

    if (!middleLight) {
        throw new Error("Could not identify the middle light");
    }

    return middleLight;
}

const part2 = (graph) => {
    const alignmentTargets = {
        1: { x: 47, y: 30 },
        2: { x: 29, y: 59 },
        3: { x: 56, y: 35 }
    };
    const coordinates = buildCoordinates(graph);
    const alignedCoordinates = rotateAndFlipCoordinates(
        coordinates,
        alignmentTargets
    );
    const coordinate = alignedCoordinates.get("2026");

    if (!coordinate) {
        throw new Error("Light 2026 is missing from the grid");
    }

    return coordinate;
}

(() => {
  const inputFilePath = process.argv[2];

  if (!inputFilePath) {
    console.error("Usage: node index.js <input-file-path>");
    process.exit(1);
  }

  try {
    const instructions = getInstructions(inputFilePath);
    const graph = buildGraph(instructions);
    const gridSize = Math.sqrt(graph.size);

    if (!Number.isInteger(gridSize)) {
        throw new Error(`Light count ${graph.size} does not form a square grid`);
    }
    if (graph.size === 1) {
        console.log(graph.keys().next().value);
        process.exit(0);
    }
    if (gridSize % 2 === 0) {
        throw new Error("An even-sized grid does not have one middle light");
    }
    console.log(`Part 1: ${part1(graph, gridSize)}`);

    const coordinate2026 = part2(graph);
    console.log(`Part 2: ${coordinate2026.x},${coordinate2026.y}`);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
})()