# Wiki Index Template

File: `wiki/index.md`

```markdown
# Knowledge Base Index

> Last updated: YYYY-MM-DD

## <Topic Name>

<One-line description of this topic area.>

| Article | Summary | Updated |
|---------|---------|---------|
| [article-name.md](topic/article-name.md) | <One-line summary> | YYYY-MM-DD |

## <Another Topic>

<One-line description.>

| Article | Summary | Updated |
|---------|---------|---------|
| [another-article.md](another-topic/another-article.md) | <One-line summary> | YYYY-MM-DD |
```

## Rules

- One table per topic, sorted by article name
- Summary: one line, max ~80 characters
- Updated: reflects knowledge content change, not file mtime
- `[Archived]` prefix on summaries for archived pages
- `[MISSING]` marker when file doesn't exist (lint flag)
- Add new topic sections during ingest when a genuinely new topic appears
- Keep descriptions concise — this file is for navigation, not reading
