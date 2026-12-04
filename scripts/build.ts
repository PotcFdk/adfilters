import { appendFileSync, closeSync, mkdirSync, openSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const ROOT = "rules";
const NEWLINE = /[\r\n]+/;
const COMMENT = /^!/;

const filePath = (domain: string, name: string) => path.join(ROOT, domain, name);
const readFile = (domain: string, name: string) => readFileSync(filePath(domain, name), "utf-8");

mkdirSync("dist", { recursive: true });

using disposer = new DisposableStack();
const output = disposer.adopt(openSync("dist/list.txt", "w"), closeSync);

// Header
{
    const headerLines = readFileSync("header.txt", "utf-8").split(NEWLINE).filter(line => line.trim().length > 0);
    headerLines.splice(1, 0, `! Updated: ${new Date().toISOString()}`);
    appendFileSync(output, headerLines.join("\n") + "\n");
}

// Body
for (const domain of readdirSync(ROOT)) {
    const files = readdirSync(path.join(ROOT, domain));

    appendFileSync(output, `\n!${domain}\n`);

    // Include the ruleset's README.md.
    if (files.includes("README.md"))
        appendFileSync(output, readFile(domain, "README.md")
            .split(NEWLINE)
            .map(line => `! // ${line}`)
            .join("\n")
        + "\n");

    // Include all rule files of thie ruleset.
    for (const ruleFile of files.filter(fileName => fileName.endsWith(".txt"))) {
        appendFileSync(output, `!-> ${path.parse(ruleFile).name}\n`);
        const rule = readFile(domain, ruleFile);
        appendFileSync(output, rule
            .split(NEWLINE)
            .map(line => line.trimEnd())
            .filter(line => line.length > 0)
            .filter(line => !COMMENT.test(line))
            .join("\n")
        )
        appendFileSync(output, "\n");
    }
}
