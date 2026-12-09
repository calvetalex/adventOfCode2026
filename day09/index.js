/**
 *  Goal is to parse a file that represents a motherboard
 *   # is an obstruction; no traces can pass through this tile.
 *   . is a damaged trace. A trace clearly was supposed to be here, but you can't tell what shape it needs to be.
 *   | is a vertical trace. It connects to the tiles above and below it.
 *   - is a horizontal trace. It connects to its left and right.
 *   The last four types of tiles are all corner-shaped traces:
 *       F connects to the tile below it and the tile to the right.
 *       7 connects to the tile below it and the tile to the left.
 *       L connects to the tile above it and the tile to the right.
 *       J connects to the tile above it and the tile to the left.
 *   Finally, once the motherboard "repared", you need to display the time required to print it
 *       | takes 2 microseconds to print.
 *       - takes 3 microseconds to print.
 *       F takes 5 microseconds to print.
 *       7 takes 7 microseconds to print.
 *       L takes 11 microseconds to print.
 *       J takes 13 microseconds to print. 
 */
const fs = require("fs");
const path = require("path");

const DIRECTION = {
    UP: "up",
    DOWN: "down",
    LEFT: "left",
    RIGHT: "right"
}

const constraints = {
    "|": [DIRECTION.UP, DIRECTION.DOWN],
    "-": [DIRECTION.LEFT, DIRECTION.RIGHT],
    "F": [DIRECTION.DOWN, DIRECTION.RIGHT],
    "7": [DIRECTION.DOWN, DIRECTION.LEFT],
    "L": [DIRECTION.UP, DIRECTION.RIGHT],
    "J": [DIRECTION.UP, DIRECTION.LEFT]
}

const requiredTime = new Map([
    ["|", 2],
    ["-", 3],
    ["F", 5],
    ["7", 7],
    ["L", 11],
    ["J", 13]
]);

const getInstructions = (filePath) => {
    try {
        const instructions = fs.readFileSync(path.resolve(filePath), "utf-8").trim();
        return instructions.split("\n").filter(Boolean);
    } catch (error) {
        console.error("Error reading map file:", error);
        return [];
    }
}

const deduceDamagedTraces = (board) => {
    const neighborOffsets = [
        { direction: DIRECTION.UP, opposite: DIRECTION.DOWN, row: -1, column: 0 },
        { direction: DIRECTION.DOWN, opposite: DIRECTION.UP, row: 1, column: 0 },
        { direction: DIRECTION.LEFT, opposite: DIRECTION.RIGHT, row: 0, column: -1 },
        { direction: DIRECTION.RIGHT, opposite: DIRECTION.LEFT, row: 0, column: 1 }
    ];

    let changed = true;
    let repairedTiles = 0;

    while (changed) {
        changed = false;

        for (let row = 0; row < board.length; row++) {
            for (let column = 0; column < board[row].length; column++) {
                if (board[row][column] !== ".") continue;

                const requiredDirections = [];
                const forbiddenDirections = [];

                for (const neighbor of neighborOffsets) {
                    const neighborRow = row + neighbor.row;
                    const neighborColumn = column + neighbor.column;

                    if (
                        neighborRow < 0 ||
                        neighborRow >= board.length ||
                        neighborColumn < 0 ||
                        neighborColumn >= board[neighborRow].length
                    ) {
                        forbiddenDirections.push(neighbor.direction);
                        continue;
                    }

                    const neighborShape = board[neighborRow][neighborColumn];

                    if (neighborShape === "#") {
                        forbiddenDirections.push(neighbor.direction);
                    } else if (neighborShape !== ".") {
                        if (constraints[neighborShape].includes(neighbor.opposite)) {
                            requiredDirections.push(neighbor.direction);
                        } else {
                            forbiddenDirections.push(neighbor.direction);
                        }
                    }
                }

                const possibleShapes = Object.entries(constraints)
                    .filter(([shape, directions]) => {
                        const hasRequiredDirections = requiredDirections.every(
                            direction => directions.includes(direction)
                        );
                        const avoidsForbiddenDirections = forbiddenDirections.every(
                            direction => !directions.includes(direction)
                        );
                        return hasRequiredDirections && avoidsForbiddenDirections;
                    })
                    .map(([shape]) => shape);

                if (possibleShapes.length === 1) {
                    board[row][column] = possibleShapes[0];
                    repairedTiles++;
                    changed = true;
                }
            }
        }
    }

    return {
        board,
        repairedTiles
    };
}

const calculateRequiredTime = (board) => {
    let timeToPrint = 0;

    for (let row = 0; row < board.length; row++) {
        for (let column = 0; column < board[row].length; column++) {
            const baseTime = requiredTime.get(board[row][column]);

            if (baseTime !== undefined) {
                const positionFactor = 1 + row + (1000 * column);
                timeToPrint += baseTime * positionFactor;
            }
        }
    }

    return timeToPrint;
}

(() => {
  const inputFilePath = process.argv[2];

  if (!inputFilePath) {
    console.error("Usage: node index.js <input-file-path>");
    process.exit(1);
  }

  try {
    const instructions = getInstructions(inputFilePath);
    const board = instructions.map(line => line.split(""));
    const result = deduceDamagedTraces(board);

    console.log(`Repaired ${result.repairedTiles} traces.`);
    console.log(`Required time: ${calculateRequiredTime(result.board)}`);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
})()