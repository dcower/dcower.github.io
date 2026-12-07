# dcower.com

Static personal website for Dillon Cower, built from structured JSON data with zero runtime frameworks.

## Updating content

Edit the data files in `data/`:
- `data/bio.json` — Home bio, links, and `featuredProjectIds` for *Selected Work*
- `data/experience.json` — Roles, publications, patents, education, and talks
- `data/projects.json` — Recent & Industry Work and Earlier Archive (`"archive": true`)

Then regenerate the static HTML pages:

```bash
uv run build.py
```

## Local preview

```bash
uv run python -m http.server 8000
```
