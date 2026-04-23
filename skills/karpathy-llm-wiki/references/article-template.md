# Wiki Article Template

File name: `wiki/<topic>/<concept-name>.md`

```markdown
# <Article Title>

> <One-sentence summary of the core claim or concept.>

## Summary

<2-5 paragraph synthesis of the topic. This is the compiled knowledge — not a copy of any single source, but an integration of everything the wiki knows about this topic.>

## Key Points

- <Point 1 — with source attribution inline>
- <Point 2>
- <Point 3>

## Details

<Extended discussion, organized with subheadings as needed.>

### <Subsection>

<Content>

## See Also

- [[../related-topic/another-article.md|Another Article Title]]
- [[article-in-same-dir.md|Article in Same Directory]]

---

**Sources**: <Author/Org (date); Author/Org (date)>
**Raw**: [../../raw/topic/source-file.md](../../raw/topic/source-file.md)
**Created**: YYYY-MM-DD
**Updated**: YYYY-MM-DD
```

## Rules

- **Sources** field: semicolon-separated list of author/org + date
- **Raw** field: semicolon-separated markdown links to raw files (relative path from this file)
- **Created**: date the article was first created
- **Updated**: date the knowledge content last materially changed (not file timestamp)
- File name: after the concept, not the source file
- See Also links use `[[path|display]]` wiki-link syntax or standard markdown links
- When merging new sources: update content, add to Sources/Raw, refresh Updated date
- Flag contradictions inline: `⚠️ **Contradiction**: [Source A] claims X, but [Source B] claims Y.`
