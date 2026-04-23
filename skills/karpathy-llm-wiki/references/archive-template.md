# Archive Page Template

File: `wiki/<topic>/<query-topic>-overview.md`

```markdown
# <Query Topic>: Overview

> <One-sentence answer to the original query.>
> [Archived from query on YYYY-MM-DD]

## Answer

<Full synthesized answer — can include comparison tables, analysis, charts, etc.>

## Key Findings

- <Finding 1>
- <Finding 2>

## Open Questions

- <Question that the wiki couldn't fully answer>
- <Area needing more sources>

---

**Sources**: [article.md](topic/article.md); [another.md](topic/another.md)
**Created**: YYYY-MM-DD
```

## Rules

- Always a **new** page — never merge into existing articles
- Sources: markdown links to wiki articles cited (not raw files)
- No Raw field — content comes from wiki synthesis, not raw ingestion
- Prefix summary in `index.md` with `[Archived]`
- File name reflects the query topic
- Place in most relevant topic directory
- Rewrite conversation paths (project-root-relative) to file-relative paths
