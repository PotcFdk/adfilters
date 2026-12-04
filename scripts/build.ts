import { appendFileSync, closeSync, mkdirSync, openSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import packageJson from "../package.json" with { type: "json" };

const ROOT = "rules";
const NEWLINE = /[\r\n]+/;
const COMMENT = /^!/;
const REPO_URL = /^(?:git\+)?(?<url>https:\/\/.+?)(?:\.git)?$/;

const filePath = (domain: string, name: string) => path.join(ROOT, domain, name);
const readFile = (domain: string, name: string) => readFileSync(filePath(domain, name), "utf-8");

mkdirSync("dist", { recursive: true });

using disposer = new DisposableStack();
const output = disposer.adopt(openSync("dist/list.txt", "w"), closeSync);

// Header
{
    const headers = {
        Title: packageJson.name,
        Updated: new Date().toISOString(),
        Homepage: packageJson.homepage,
        License: packageJson.homepage + "LICENSE",
        Source: packageJson.repository.url.match(REPO_URL)?.groups?.["url"]
    };
    appendFileSync(output, Object.entries(headers)
        .map(([k, v]) => `! ${k}: ${v}`)
        .join("\n")
        + "\n");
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
