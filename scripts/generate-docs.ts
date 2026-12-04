import { cpSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "fs";
import chokidar from "chokidar";
import path from "path";
import { fileURLToPath } from "url";
import packageJson from "../package.json" with { type: "json" };
import nunjucks from "nunjucks";
import { REPO_URL } from "./common/constants.ts";

const WATCH_MODE = process.argv[2] === "--watch";

const fp = (p: string) => path.resolve(path.dirname(fileURLToPath(import.meta.url)), p);
const rulesPath = fp("../rules");

mkdirSync(fp("../dist"), { recursive: true });

const domains = readdirSync(rulesPath)
    .filter(domain => statSync(path.join(rulesPath, domain)).isDirectory());

const templatesDir = [path.resolve("templates"), path.resolve("rules")];

const env = nunjucks.configure(templatesDir, {
    noCache: true
});

env.addGlobal("package", packageJson);
env.addGlobal("domains", domains);
env.addGlobal("repo_url", REPO_URL);

const subscribeUri = new URL("https://subscribe.adblockplus.org/");
subscribeUri.searchParams.set("location", new URL("list.txt", packageJson.homepage).href);
subscribeUri.searchParams.set("title", packageJson.name);

env.addGlobal("subscribe_uri", subscribeUri.href);

function renderReadme() {
    try {
        const content = env.render("README.md.njk");
        writeFileSync("README.md", content, "utf-8");
        console.log("README.md rendered");
    } catch (error) {
        console.error("README render failed:", error);
    }
}

function renderPage() {
    try {
        const content = env.render("index.njk", {
            readmes: Object.fromEntries(
                domains.map(domain => [domain, readFileSync(`rules/${domain}/README.md`, "utf-8")])
            ),
            screenshots: Object.fromEntries(
                domains.map (domain => [domain, {
                    before: `./screenshots/${domain}/before.png`,
                    after: `./screenshots/${domain}/after.png`,
                }])
            )
        });
        writeFileSync("dist/index.html", content, "utf-8");
        console.log("index.html rendered");
    } catch (error) {
        console.error("index render failed:", error);
    }
}

function copyResources() {
    cpSync(fp("../resources/screenshots"), fp("../dist/screenshots"), {
        recursive: true,
    });
    console.log("screenshots copied");
    cpSync(fp("../LICENSE"), fp("../dist/LICENSE"));
    console.log("LICENSE copied");
}

function buildEverything() {
    renderReadme();
    renderPage();
    copyResources();
}

if (WATCH_MODE)
    chokidar
        .watch(templatesDir, { ignoreInitial: true })
        .on("ready", buildEverything)
        .on("all", (event, file) => {
            console.log(`${event}: ${file}`);
            buildEverything();
        })
        .on("error", console.error);
else
    buildEverything();
