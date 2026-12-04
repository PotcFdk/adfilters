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

for (const domain of readdirSync(ROOT)) {
    appendFileSync(output, `!${domain}\n`);
    for (const ruleFile of readdirSync(path.join(ROOT, domain))) {
        appendFileSync(output, `!->${path.parse(ruleFile).name}\n`);
        const rule = readRule(domain, ruleFile);
        appendFileSync(output, rule
            .split(NEWLINE)
            .filter(line => !COMMENT.test(line))
            .join("\n")
        )
        appendFileSync(output, "\n");
    }
    appendFileSync(output, "\n");
}
