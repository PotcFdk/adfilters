import packageJson from "../../../package.json" with { type: "json" };
import { REGEX_NEWLINE, REPO_URL, type Package } from "../constants.ts";
import { DomainSet } from "./DomainSet.ts";
import type { Renderable } from "./Renderable.ts";

const UPDATED_LINE = /^! Updated: (.+)$/m;

export class BlockList implements Renderable {
	private static normalize(text: string): string {
		return text.replaceAll(REGEX_NEWLINE, "\n").trim();
	}

	readonly #package: Package;
	readonly #domainSets: DomainSet[];

	constructor(pkg: Package) {
		this.#package = pkg;
		this.#domainSets = DomainSet.loadAll();
	}

	public get package() {
		return this.#package;
	}

	public get domainSets() {
		return this.#domainSets;
	}

	/** True if `previous` is identical to this list's rendered output, apart from the timestamp. */
	public matches(previous: string): boolean {
		const oldTimestamp = UPDATED_LINE.exec(previous)?.[1];
		if (oldTimestamp === undefined)
			return false;
		return BlockList.normalize(this.render(oldTimestamp)) === BlockList.normalize(previous);
	}

	public render(timestamp: string): string {
		const { title, categories } = this.#package;
		const body = [
			`! Title: ${title}`,
			`! Updated: ${timestamp}`,
			`! Homepage: ${packageJson.homepage}`,
			`! License: ${packageJson.homepage}LICENSE`,
			`! Source: ${REPO_URL}`,
		];

		for (const domainSet of this.#domainSets) {
			const section = domainSet.render(categories);
			if (section.length > 0)
				body.push("\n" + section);
		}

		return body.join("\n") + "\n";
	}
}
