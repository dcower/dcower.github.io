# dcower.com Shared Brand Kit

Single source of truth for the pure-SVG tapered 5-band rainbow fan mark (`<dc-brand>`), synced 5-ribbon parallel wave divider (`<dc-wave>`), and favicon across all `dcower.com/*` GitHub Pages sites.

## Usage on any `dcower.com/*` sub-site

Add in `<head>`:
```html
<link rel="icon" type="image/svg+xml" href="/img/favicon.svg">
<script src="/brand/brand.js" defer></script>
```

Add in your header:
```html
<dc-brand sub="Sub-Site Name" sub-href="./"><a href="/">Dillon Cower</a></dc-brand>
```

Add as a section divider below the hero/page header:
```html
<dc-wave aria-hidden="true"></dc-wave>
```

## Sub-sites using this kit

- `https://dcower.com/` (`dcower/dcower.github.io` — Home, Experience, Projects, 404)
- `https://dcower.com/anachronisms/` (`dcower/anachronisms` — Hub + exhibits)
