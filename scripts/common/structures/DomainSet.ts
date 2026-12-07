import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { type Category } from "../constants.ts";
import { RuleSet } from "./RuleSet.ts";
import { type Renderable } from "./Renderable.ts";

export class DomainSet implements Renderable {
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

	/** Creates a DomainSet object from a directory relative to the rules directory. */
	public static fromDirectory(dirPath: string): DomainSet {
		const files = readdirSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../rules", dirPath))
			.filter(file => file.endsWith(".txt"));

		return new DomainSet(
			path.basename(dirPath),
			files.map(file => RuleSet.fromFile(path.join(dirPath, file)))
		);
	}

	/** Loads a DomainSet for every domain directory in the rules directory. */
	public static loadAll(): DomainSet[] {
		const rulesPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../rules");
		return readdirSync(rulesPath)
			.filter(domain => statSync(path.join(rulesPath, domain)).isDirectory())
			.map(domain => DomainSet.fromDirectory(domain));
	}

	public render(categories?: readonly Category[]): string {
		const ruleFiles = this.#ruleFiles.filter(file => categories ? categories.includes(file.category) : true);
		if (ruleFiles.length === 0)
			return "";
		return [`!${this.domain}`, ...ruleFiles.map(file => file.render())].join("\n");
	}
}
