# Project Rules

## Scope

- This repository is the standalone CMS admin system for MidEarth Travel.
- Do not add the CMS admin to the `Midearth-Travel` public website repository.
- Do not generate or edit public website layout, React components, CSS classes, HTML, or JavaScript from CMS content.

## Language

- Source code, variable names, type names, interfaces, API names, comments, seed data, and UI copy must be in English.
- Do not put Chinese text in `src/`, tests, config, or user-facing UI strings.
- Project planning docs may be bilingual only when explicitly needed, but implementation files stay English-only.

## Fixed Layout Boundary

- Homepage modules are fixed and must not be user-created, deleted, or reordered.
- Do not expose fields named `layout`, `columns`, `order`, `width`, `height`, `style`, `className`, `css`, `html`, `script`, `fontSize`, `gridTemplate`, `component`, or `moduleType`.
- CMS content may include text, plain multiline text, image references, links, toggles, fixed-slot references, and published tour references.

## Engineering

- Prefer TypeScript types and small pure functions for content rules.
- Write tests before business logic and validation behavior.
- Keep UI quiet and work-focused; use MidEarth Travel brand colors as accents, not as a marketing-page treatment.
- Do not run `sudo`.
- Preserve unrelated user changes in the workspace.
