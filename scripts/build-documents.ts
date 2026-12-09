import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { watch } from "chokidar";
import nunjucks from "nunjucks";

import packageJson from "../package.json" with { type: "json" };
import { PACKAGES, REPO_URL } from "./common/constants.ts";
import { DomainSet } from "./common/structures/DomainSet.ts";

const IS_WATCH_MODE = process.argv[2] === "--watch";

const fp = (p: string) => path.resolve(path.dirname(fileURLToPath(import.meta.url)), p);
const templatesDirectory = fp("../templates");
const rulesPath = fp("../rules");

mkdirSync(fp("../dist"), { recursive: true });

const domainSets = DomainSet.loadAll();
const domains = domainSets.map(set => set.domain);

const environment = nunjucks.configure(templatesDirectory, {
	noCache: true,
});

environment.addGlobal("package", packageJson);
environment.addGlobal("domains", domains);
environment.addGlobal("repo_url", REPO_URL);

const makeSubscribeUri = (file: string, title: string) => {
	const uri = new URL("https://subscribe.adblockplus.org/");
	uri.searchParams.set("location", new URL(file, packageJson.homepage).href);
	uri.searchParams.set("title", title);
	return uri.href;
};

const listUrl = (file: string) => new URL(file, packageJson.homepage).href;

environment.addGlobal("subscribe_uris", Object.fromEntries(PACKAGES.map(pkg => [pkg.name, makeSubscribeUri(pkg.file, pkg.title)])));
environment.addGlobal("list_urls", Object.fromEntries(PACKAGES.map(pkg => [pkg.name, listUrl(pkg.file)])));

const matrix = domainSets.flatMap(set =>
	set.ruleFiles.map(rule => ({
		domain: rule.domain,
		name: rule.name,
		category: rule.category,
		description: rule.description,
		cells: PACKAGES.map(pkg => (pkg.categories.includes(rule.category) ? pkg.symbol : "")),
	}))
);

const rulesByDomain = Object.fromEntries(
	domainSets.map(set => [
		set.domain,
		set.ruleFiles.map(rule => ({
			name: rule.name,
			description: rule.description,
			packages: PACKAGES
				.filter(pkg => pkg.categories.includes(rule.category))
				.map(pkg => ({ name: pkg.name, symbol: pkg.symbol })),
		})),
	])
);

environment.addGlobal("packages", PACKAGES);
environment.addGlobal("matrix", matrix);
environment.addGlobal("rules_by_domain", rulesByDomain);

function renderReadme() {
	try {
		const content = environment.render("README.md.njk");
		writeFileSync(fp("../README.md"), content, "utf8");
		console.log("README.md rendered");
	} catch (error) {
		console.error("README render failed:", error);
	}
}

function renderPage() {
	try {
		const content = environment.render("index.njk", {
			screenshots: Object.fromEntries(
				domains.map(domain => [domain, {
					before: `./screenshots/${domain}/before.png`,
					after: `./screenshots/${domain}/after.png`,
				}])
			),
		});
		writeFileSync(fp("../dist/index.html"), content, "utf8");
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

if (IS_WATCH_MODE)
	watch([templatesDirectory, rulesPath], { ignoreInitial: true })
		.on("ready", buildEverything)
		.on("all", (event, file) => {
			console.log(`${event}: ${file}`);
			buildEverything();
		})
		.on("error", console.error);
else
	buildEverything();
