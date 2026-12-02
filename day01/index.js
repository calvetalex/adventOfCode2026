/**
 * Goal is to count the occurrences of each integer in the input file
 * Then find the product given by the top3 of those counts and by the last 3 elements
 */

const fs = require("node:fs");
const path = require("node:path");

const inputPath = process.argv[2];

if (!inputPath) {
	console.error("Usage: node index.js <input-file-path>");
	process.exit(1);
}

try {
	const input = fs.readFileSync(path.resolve(inputPath), "utf8");
	const elementCounts = new Map();

	for (const line of input.split(/\r?\n/)) {
		const value = line.trim();
		if (!value) continue;

		const element = Number(value);
		if (!Number.isInteger(element)) {
			throw new Error(`Invalid integer in input: "${value}"`);
		}

		elementCounts.set(element, (elementCounts.get(element) ?? 0) + 1);
	}
	console.log(`Element counts: ${Array.from(elementCounts.keys()).length}`);

	const top = [...elementCounts.entries()]
		.sort(([, countA], [, countB]) => countB - countA)
		.slice(0, 3)
		.map(([element]) => element);

	const last = [...elementCounts.entries()]
		.sort(([, countA], [, countB]) => countA - countB)
		.slice(0, 3)
		.map(([element]) => element);

	console.log(`Top 3 elements: ${top.join(", ")}`);
	console.log(`Last 3 elements: ${last.join(", ")}`)
	const product = top.reduce((acc, element) => acc * element, 1);
	const productLast = last.reduce((acc, element) => acc * element, 1);
	console.log(`Result Top: ${product}`);
	console.log(`Result Last: ${productLast}`);
} catch (error) {
	console.error(`Unable to read or parse "${inputPath}": ${error.message}`);
	process.exit(1);
}
