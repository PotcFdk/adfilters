import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import packageJson from "../package.json" with { type: "json" };
import { REPO_URL } from "./common/constants.ts";

const ROOT = "rules";
const OUTPUT = "dist/list.txt";
const NEWLINE = /[\r\n]+/;
const COMMENT = /^!/;
const UPDATED_LINE = /^! Updated: (.+)$/m;

const filePath = (domain: string, name: string) => path.join(ROOT, domain, name);
const readFile = (domain: string, name: string) => readFileSync(filePath(domain, name), "utf-8");
const normalize = (text: string) => text.replace(/\r\n/g, "\n").trim();

function getPreviousList(): string | undefined {
	// try {
	// 	return readFileSync(OUTPUT, "utf-8");
	// } catch {
	// 	// No previous local build.
	// }
	try {
		return execFileSync("git", ["show", "origin/gh-pages:list.txt"], { encoding: "utf-8" });
	} catch {
		return undefined;
	}
}

function stripUpdated(content: string) {
	return content.replace(UPDATED_LINE, "! Updated: [stripped]");
}

function listsAreEqual(a: string, b: string) {
	return stripUpdated(normalize(a)) === stripUpdated(normalize(b));
}

mkdirSync("dist", { recursive: true });

const body: string[] = [];

// Header
{
	const headers = {
		Title: packageJson.name,
		Updated: new Date().toISOString(),
		Homepage: packageJson.homepage,
		License: packageJson.homepage + "LICENSE",
		Source: REPO_URL
	};
	Object.entries(headers)
		.map(([k, v]) => `! ${k}: ${v}`)
		.forEach(line => body.push(line));
}

// Body
for (const domain of readdirSync(ROOT)) {
	const files = readdirSync(path.join(ROOT, domain));

	body.push("");
	body.push(`!${domain}`);

	// Include the ruleset's README.md.
	if (files.includes("README.md"))
		readFile(domain, "README.md")
			.trim()
			.split(NEWLINE)
			.map(line => `! // ${line}`)
			.forEach(line => body.push(line));

	// Include all rule files of this ruleset.
	for (const ruleFile of files.filter(fileName => fileName.endsWith(".txt"))) {
		body.push(`!-> ${path.parse(ruleFile).name}`);
		const rule = readFile(domain, ruleFile);
		rule
			.split(NEWLINE)
			.map(line => line.trimEnd())
			.filter(line => line.length > 0)
			.filter(line => !COMMENT.test(line))
			.forEach(line => body.push(line));
	}
}

const list = body.join("\n");
const previousList = getPreviousList() || "";

const changed = !listsAreEqual(list, previousList);

if (changed)
	writeFileSync(OUTPUT, list, "utf-8");
else
	writeFileSync(OUTPUT, previousList, "utf-8");
