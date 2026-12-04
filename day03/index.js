/**
 * For a given map, we need to find the squares inside
 * A square is defined by '#' chars forming its corners
 */

const fs = require("fs")
const path = require("node:path")

const getMap = (filePath) => {
    try {
        const map = fs.readFileSync(path.resolve(filePath), "utf-8").trim();
        return map.split("\n").map(line => line.split(""));
    } catch (error) {
        console.error("Error reading map file:", error);
        return [];
    }
}

const findSquaresInMap = (map) => {
    const squares = [];

    const height = map.length;
    const width = map[0]?.length ?? 0;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (map[y][x] !== "#") {
                continue;
            }

            const maxDistance = Math.min(width - 1 - x, height - 1 - y);

            for (let distance = 1; distance <= maxDistance; distance++) {
                if (
                    map[y][x + distance] === "#" &&
                    map[y + distance][x] === "#" &&
                    map[y + distance][x + distance] === "#"
                ) {
                    squares.push({
                        positionStart: { x, y },
                        positionEnd: { x: x + distance, y: y + distance }
                    });
                }
            }
        }
    }

    return squares;
}

const findSquareInAnyDirection = (map) => {
    const squares = [];
    const seenSquares = new Set();
    const trees = [];

    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < (map[y]?.length ?? 0); x++) {
            if (map[y][x] === "#") {
                trees.push({ x, y });
            }
        }
    }

    for (let i = 0; i < trees.length; i++) {
        for (let j = i + 1; j < trees.length; j++) {
            const positionA = trees[i];
            const positionB = trees[j];
            const dx = positionB.x - positionA.x;
            const dy = positionB.y - positionA.y;

            for (const direction of [1, -1]) {
                const perpendicularX = -dy * direction;
                const perpendicularY = dx * direction;
                const otherPositionA = {
                    x: positionA.x + perpendicularX,
                    y: positionA.y + perpendicularY
                };
                const otherPositionB = {
                    x: positionB.x + perpendicularX,
                    y: positionB.y + perpendicularY
                };

                if (
                    map[otherPositionA.y]?.[otherPositionA.x] !== "#" ||
                    map[otherPositionB.y]?.[otherPositionB.x] !== "#"
                ) {
                    continue;
                }

                const corners = [
                    positionA,
                    positionB,
                    otherPositionA,
                    otherPositionB
                ];
                const squareKey = corners
                    .map(({ x, y }) => `${x},${y}`)
                    .sort()
                    .join("|");

                if (seenSquares.has(squareKey)) {
                    continue;
                }

                seenSquares.add(squareKey);
                squares.push({ corners });
            }
        }
    }

    return squares;
}

(() => {
    const inputFilePath = process.argv[2];
    
    if (!inputFilePath) {
        console.error("Usage: node index.js <input-file-path>");
        process.exit(1);
    }
    const map = getMap(inputFilePath);
    console.log(`Map Rows: ${map.length}`);

    const squares = findSquaresInMap(map);
    console.log(`Squares found: ${squares.length}`);
    const squaresInAnyDirection = findSquareInAnyDirection(map);
    console.log(`Squares found in any direction: ${squaresInAnyDirection.length}`);
})()