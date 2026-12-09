import packageJson from "../../package.json" with { type: "json" };

const REGEX_REPO_URL = /^(?:git\+)?(?<url>https:\/\/.+?)(?:\.git)?$/;
export const REGEX_NEWLINE = /[\r\n]+/g;

export const REPO_URL = REGEX_REPO_URL.exec(packageJson.repository.url)?.groups?.["url"];

export const CATEGORIES = ["unlock", "cleanup", "tweaks"] as const;
export type Category = (typeof CATEGORIES)[number];

export function isCategory(input?: unknown): input is Category {
	return CATEGORIES.some(category => category === input);
}

export type Package = {
	name: string;
	file: string;
	title: string;
	symbol: string;
	description: string;
	categories: readonly Category[]
};

export const PACKAGES: Package[] = [
	{ name: "full", file: "list.txt", title: packageJson.projectname, symbol: "✅", description: "Everything, including opinionated feed cleanup.", categories: CATEGORIES },
	{ name: "lite", file: "lite.txt", title: `${packageJson.projectname} (lite)`, symbol: "☑️", description: "Unrestricts content and removes various annoyances. Relatively unopinionated.", categories: ["unlock", "cleanup"] },
];
