import { readdirSync, statSync, writeFileSync } from "fs";
import chokidar from "chokidar";
import path from "path";
import { fileURLToPath } from "url";
import packageJson from "../package.json" with { type: "json" };
import nunjucks from "nunjucks";

const fp = (p: string) => path.resolve(path.dirname(fileURLToPath(import.meta.url)), p);
const rulesPath = fp("../rules");

const domains = readdirSync(rulesPath)
    .filter(domain => statSync(path.join(rulesPath, domain)).isDirectory());

const templatesDir = [path.resolve("templates"), path.resolve("rules")];

const env = nunjucks.configure(templatesDir, {
    autoescape: false,
    noCache: true
});

env.addGlobal("package", packageJson);

function renderReadme() {
    try {
        const content = env.render("README.md.njk", { domains });
        writeFileSync("README.md", content, "utf-8");
        console.log("README.md rendered");
    } catch (error) {
        console.error("README render failed:", error);
    }
}

chokidar
    .watch(templatesDir, { ignoreInitial: true })
    .on("ready", renderReadme)
    .on("all", (event, file) => {
        console.log(`${event}: ${file}`);
        renderReadme();
    })
    .on("error", console.error);
