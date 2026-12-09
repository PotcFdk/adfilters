import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { CATEGORIES, isCategory, REGEX_NEWLINE, type Category } from "../constants.ts";
import type { Renderable } from "./Renderable.ts";

const CATEGORY_LINE = /^! Category: (\S+)$/;
const DESCRIPTION_LINE = /^! Description: (.+)$/;
const COMMENT = /^!/;

function resolveRulePath(filePath: string) {
	return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../rules", filePath);
}

export class RuleSet implements Renderable {
	/** Creates a RuleFile object, given its path relative to the rules directory. */
	public static fromFile(filePath: string): RuleSet {
		const file = readFileSync(resolveRulePath(filePath), "utf8");
		const lines = file.split(REGEX_NEWLINE).map(line => line.trimEnd());

		const category = CATEGORY_LINE.exec(lines[0] ?? "")?.[1];
		if (!isCategory(category))
			throw new RangeError(
				`Missing or invalid category in ${filePath}: expected first line to be "! Category: <name>" where <name> is one of ${CATEGORIES.join(", ")}.`
			);

		const description = DESCRIPTION_LINE.exec(lines[1] ?? "")?.[1];
		if (!description)
			throw new RangeError(
				`Missing or invalid description in ${filePath}: expected second line to be "! Description: <text>".`
			);

		return new RuleSet(
			path.dirname(filePath),
			path.parse(filePath).name,
			category,
			description,
			lines
		);
	}

	readonly #domain: string;
	readonly #name: string;
	readonly #category: Category;
	readonly #description: string;
	readonly #content: string[];

	private constructor(domain: string, name: string, category: Category, description: string, content: string[]) {
		this.#domain = domain;
		this.#name = name;
		this.#category = category;
		this.#description = description;
		this.#content = content;
	}

	public get rawContent() {
		return this.#content;
	}

	public get content() {
		return this.#content.filter(line => line.length > 0 && !COMMENT.test(line));
	}

	public get domain() {
		return this.#domain;
	}

	public get name() {
		return this.#name;
	}

	public get category() {
		return this.#category;
	}

	public get description() {
		return this.#description;
	}


	public render(): string {
		return [`!-> ${this.name} | ${this.description}`, ...this.content].join("\n");
	}
}
