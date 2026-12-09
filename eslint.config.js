import eslintJs from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig } from "eslint/config";
import packageJson from "eslint-package-json";
import { importX } from "eslint-plugin-import-x";
import unicorn from "eslint-plugin-unicorn";
import { configs as tsConfigs, parser as tsParser, plugin as tsPlugin } from "typescript-eslint";

export default defineConfig([
	{
		ignores: ["dist/"],
	},
	{
		files: ["**/*.?(c|m)@(ts|js)"],
		languageOptions: {
			parser: tsParser,
			parserOptions: {
				projectService: true,
			},
		},
		plugins: {
			unicorn,
			stylistic,
			eslintJs,
			"@typescript-eslint": tsPlugin,
			"import-x": importX,
		},
		extends: [
			"eslintJs/recommended",
			"@typescript-eslint/recommended-type-checked",
			"unicorn/recommended",
			"import-x/recommended",
		],
		rules: {
			// Disabled for aesthetic reasons:
			"unicorn/no-asterisk-prefix-in-documentation-comments": "off",
			"unicorn/prefer-spread": "off",
			"unicorn/prefer-ternary": "off",
			"unicorn/single-line-block-comment-style": "off",

			// Base ESLint rules not in eslintJs/recommended that we add into the mix:
			"radix": "error",
			"eqeqeq": ["error", "always"],

			// Enable some rules not relected by the recommended config:
			"@typescript-eslint/no-deprecated": "error",
			"@typescript-eslint/no-misused-spread": "error",
			"@typescript-eslint/no-unnecessary-template-expression": "error",
			"import-x/no-default-export": "error",

			/*
			 * Rules that require more complex configuration.
			 */

			"@typescript-eslint/no-unused-vars": [
				"warn",
				{
					args: "all",
					argsIgnorePattern: "^_",
					caughtErrors: "all",
					caughtErrorsIgnorePattern: "^_",
					destructuredArrayIgnorePattern: "^_",
					varsIgnorePattern: "^_",
					ignoreRestSiblings: true,
				},
			],

			"@typescript-eslint/consistent-type-imports": [
				"error",
				{
					"fixStyle": "inline-type-imports",
				},
			],

			"import-x/consistent-type-specifier-style": ["error", "prefer-top-level-if-only-type-imports"],

			"unicorn/expiring-todo-comments": [
				"warn",
				{
					"allowWarningComments": false,
				},
			],

			"unicorn/name-replacements": [
				"error",
				{
					replacements: {
						args: false,
						pkg: false,
					},
				},
			],

			// These are all only used for aesthetics and formatting.

			"import-x/newline-after-import": "error",

			"import-x/order": [
				"error",
				{
					"newlines-between": "always",
					"groups": [
						[
							"builtin",
							"external",
						],
						[
							"parent",
							"sibling",
							"index",
						],
					],
				},
			],

			"stylistic/indent": [
				"error",
				"tab",
				{
					"flatTernaryExpressions": true,
				},
			],
			"stylistic/eol-last": [
				"error",
			],
			"stylistic/linebreak-style": [
				"error",
				"unix",
			],
			"stylistic/quotes": [
				"error",
				"double",
				{
					"avoidEscape": true,
				},
			],
			"stylistic/semi": [
				"error",
				"always",
			],
			"stylistic/comma-dangle": [
				"error",
				{
					"arrays": "always-multiline",
					"objects": "always-multiline",
					"imports": "always-multiline",
					"exports": "always-multiline",
					"functions": "only-multiline", // Allow but don't require.
					"importAttributes": "always-multiline",
					"dynamicImports": "always-multiline",
					"enums": "always-multiline",
					"generics": "always-multiline",
					"tuples": "always-multiline",
				},
			],
			"stylistic/space-before-function-paren": [
				"error",
				{
					anonymous: "never",
					named: "never",
					asyncArrow: "always",
					catch: "always",
				},
			],
			"stylistic/function-call-spacing": [
				"error",
				"never",
			],
			"stylistic/no-trailing-spaces": "error",
		},
	},
	{
		files: ["scripts/common/structures/**/*.ts"],
		rules: {
			"unicorn/filename-case": [
				"error",
				{
					case: "pascalCase",
					checkDirectories: false,
				},
			],
		},
	},
	{
		files: ["**/*.?(c|m)js"],
		extends: [tsConfigs.disableTypeChecked], // Disable type-checked linting for non-TypeScript files.
		rules: {
			"import-x/no-default-export": "off", // eslint config uses a default export.
		},
	},
	{
		files: ["**/package.json"],
		plugins: {
			"package-json": packageJson,
		},
		extends: [
			"package-json/recommended",
		],
		rules: {
			"package-json/prefer-shorthand": "off",
			"package-json/consistent-name-casing": "error",
			"package-json/require-private": "error",
			"package-json/restrict-fields-when-private": "error",
			"package-json/sort-scripts": "error",
			"package-json/types-in-dev-dependencies": "error",
		},
	},
]);
