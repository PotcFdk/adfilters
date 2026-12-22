# PotcFdk&#39;s AdFilters
### 🏠 https://potcfdk.github.io/adfilters/  
A small collection of ad and annoyance filters.  
Written for [uBlock Origin](https://github.com/gorhill/uBlock).  

## Installation
1. Install *uBlock Origin* or another compatible ad blocker.
2. Pick a list and subscribe:
- **full** — Everything, including opinionated feed cleanup.  
     [Click here](https://subscribe.adblockplus.org/?location=https%3A%2F%2Fpotcfdk.github.io%2Fadfilters%2Flist.txt&amp;title=PotcFdk%27s+AdFilters) or manually subscribe to `https://potcfdk.github.io/adfilters/list.txt`.
- **lite** — Unrestricts content and removes various annoyances. Relatively unopinionated.  
     [Click here](https://subscribe.adblockplus.org/?location=https%3A%2F%2Fpotcfdk.github.io%2Fadfilters%2Flite.txt&amp;title=PotcFdk%27s+AdFilters+%28lite%29) or manually subscribe to `https://potcfdk.github.io/adfilters/lite.txt`.

## Rules
**full** includes every rule,  
**lite** is everything except the opinionated tweaks:

| Rule | Category | **full** | **lite** | Description |
|:-----|:---------|:---:|:---:|:-----|
| [instagram.com/login-prompt](rules/instagram.com/login-prompt.txt) | unlock | ✅ | ☑️ | Removes the login prompt on profile pages and individual posts. |
| [nytimes.com/login-prompt](rules/nytimes.com/login-prompt.txt) | unlock | ✅ | ☑️ | Removes the login prompt and related gradient overlays and fixes scrolling. |
| [reddit.com/age-gate](rules/reddit.com/age-gate.txt) | unlock | ✅ | ☑️ | Bypasses forced NSFW login prompts along with no-scroll overlays and content blurring. |
| [reddit.com/login-sidebar](rules/reddit.com/login-sidebar.txt) | cleanup | ✅ | ☑️ | Removes the login sidebar that encourages creating an account. |
| [youtube.com/subscriptions](rules/youtube.com/subscriptions.txt) | tweaks | ✅ |  | Hides the "Shorts" and "Most relevant" sections from the subscriptions feed. |

