# Raw Source Template

File name: `raw/<topic>/YYYY-MM-DD-descriptive-slug.md`

```markdown
---
Source: <URL or "Pasted by user">
Collected: YYYY-MM-DD
Published: YYYY-MM-DD or Unknown
Title: <Original title>
Author: <Author name if known>
---

<Original content here — preserve text, clean formatting noise>
```

## Rules

- Metadata header is YAML front matter between `---` delimiters
- `Source`: full URL if online, or "Pasted by user" / "Uploaded file"
- `Collected`: date you fetched it (today)
- `Published`: original publication date from the source; `Unknown` if not available
- Never modify existing raw files
- File names: kebab-case, max 60 chars after the date prefix
- Duplicate names: append numeric suffix (`-2`, `-3`, ...)
