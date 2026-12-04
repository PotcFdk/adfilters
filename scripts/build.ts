import { appendFileSync, closeSync, mkdirSync, openSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const ROOT = "rules";
const NEWLINE = /[\r\n]+/;
const COMMENT = /^!/;

const rulePath = (domain: string, name: string) => path.join(ROOT, domain, name);
const readRule = (domain: string, name: string) => readFileSync(rulePath(domain, name), "utf-8");

using disposer = new DisposableStack();

mkdirSync("dist", { recursive: true });
const output = disposer.adopt(openSync("dist/list.txt", "w"), closeSync);

// Header
{
    const headerLines = readFileSync("header.txt", "utf-8").split(NEWLINE).filter(line => line.trim().length > 0);
    headerLines.splice(1, 0, `! Updated: ${new Date().toISOString()}`);
    appendFileSync(output, headerLines.join("\n") + "\n");
}

// Body
for (const domain of readdirSync(ROOT)) {
    appendFileSync(output, `\n!${domain}\n`);
    for (const ruleFile of readdirSync(path.join(ROOT, domain))) {
        appendFileSync(output, `!->${path.parse(ruleFile).name}\n`);
        const rule = readRule(domain, ruleFile);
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
