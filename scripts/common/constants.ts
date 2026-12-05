import packageJson from "../../package.json" with { type: "json" };

const REGEX_REPO_URL = /^(?:git\+)?(?<url>https:\/\/.+?)(?:\.git)?$/;

export const REPO_URL = packageJson.repository.url.match(REGEX_REPO_URL)?.groups?.["url"]
