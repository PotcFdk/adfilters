import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { Category } from "../constants.ts";
import { RuleSet } from "./RuleSet.ts";
import type { Renderable } from "./Renderable.ts";

function resolveDomainPath(directoryPath: string) {
	return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../rules", directoryPath);
}

export class DomainSet implements Renderable {
	/** Creates a DomainSet object from a directory relative to the rules directory. */
	public static fromDirectory(directoryPath: string): DomainSet {
		const files = readdirSync(resolveDomainPath(directoryPath))
			.filter(file => file.endsWith(".txt"));

		return new DomainSet(
			path.basename(directoryPath),
			files.map(file => RuleSet.fromFile(path.join(directoryPath, file)))
		);
	}

	/** Loads a DomainSet for every domain directory in the rules directory. */
	public static loadAll(): DomainSet[] {
		const rulesPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../rules");
		return readdirSync(rulesPath)
			.filter(domain => statSync(path.join(rulesPath, domain)).isDirectory())
			.map(domain => this.fromDirectory(domain));
	}

	readonly #domain: string;
	readonly #ruleFiles: RuleSet[];

	private constructor(domain: string, ruleFiles: RuleSet[]) {
		this.#domain = domain;
		this.#ruleFiles = ruleFiles;
	}

	public get domain() {
		return this.#domain;
	}

	public get ruleFiles() {
		return this.#ruleFiles;
	}

	public render(categories?: readonly Category[]): string {
		const ruleFiles = this.#ruleFiles.filter(file => !categories || categories.includes(file.category));
		if (ruleFiles.length === 0)
			return "";
		return [`!${this.domain}`, ...ruleFiles.map(file => file.render())].join("\n");
	}
}
