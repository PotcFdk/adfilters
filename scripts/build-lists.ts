import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { PACKAGES } from "./common/constants.ts";
import { BlockList } from "./common/structures/BlockList.ts";

function getPreviousList(output: string): string | undefined {
	try {
		return execFileSync("git", ["show", `origin/gh-pages:${output}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
	} catch {
		return undefined;
	}
}

mkdirSync("dist", { recursive: true });

const timestamp = new Date().toISOString();

for (const package_ of PACKAGES) {
	const newList = new BlockList(package_);
	const oldList = getPreviousList(newList.package.file) ?? "";

	writeFileSync(
		path.join("dist", newList.package.file),
		newList.matches(oldList) ? oldList : newList.render(timestamp),
		"utf8"
	);
}
