# Amoot-owned diagram authoring format

This is the input contract for the interactive exploded/ordinary diagram viewer. It does not authorize importing third-party drawings.

## What may be registered

A drawing may enter the model-specific catalogue only when all of these are true:

1. The drawing was created by Amoot, or a written license explicitly permits commercial hosting and public display by Amoot.
2. The drawing is checked against the exact engine/equipment variant and serial prefix.
3. The part callouts and part numbers are checked against a traceable technical source.
4. A reviewer records an evidence ID in the catalogue, and the matching `docs/diagram-evidence/<ID>.md` file exists.
5. The evidence record documents the source, permitted use, model/serial coverage, checked part rows and independent technical review.
6. The source image is stored locally under `assets/owned-diagrams/`.

A Cat Parts Store page, Cat publication preview, a paid manual, a screenshot, a supplier image, or a generic diesel illustration is not automatically an Amoot-owned drawing.

## Catalogue record

Add one object to `diagram-catalog.js`:

- `title`, `group`, `modelLabel`, and `diagramType` (`EXPLODED` or `SCHEMATIC`)
- `models`: exact model labels accepted by the viewer (normalization ignores spaces and punctuation only)
- `serialPrefixes`: one or more verified serial prefixes; the entered serial must begin with one
- `imageUrl`: local file path below `assets/owned-diagrams/`
- `assetType: "ORIGINAL_AMOOT"`
- `rights.status: "AMOOT_CREATED"`
- `review.status: "VERIFIED"` and one or more evidence references
- `parts`: each row has a unique callout `position`, `name`, `partNumber`, and `x/y` coordinates from 0 to 100

Coordinates are percentages measured from the top-left corner of the source image. Callouts are overlaid on the original drawing and remain linked to the matching part row. A missing or invalid coordinate prevents the record from being rendered.

## When to use each drawing type

- `EXPLODED`: use only when Amoot has an original CAD assembly, measured geometry, or another independently created engineering source that establishes the relative component geometry and assembly order. The drawing must not be traced from a Cat/WinsDiesel/other third-party illustration.
- `SCHEMATIC`: use when verified technical evidence establishes the connections or functional flow, but does not establish physical position. Use lines, blocks and flow arrows; do not imply assembly order, dimensions, exact mounting position, or serial applicability that the evidence does not establish.
- If only a part list is available, publish a searchable parts table or group map—not an exploded view.
- If a relationship, position, quantity, serial break, or arrangement is uncertain, leave it out or mark it explicitly as unresolved. Do not fill gaps with a plausible-looking guess.

An exploded view and a system schematic are different deliverables. A generic educational schematic must never be registered as a model-specific Cat drawing.

## Evidence record

For each evidence ID in `review.evidenceRefs`, create `docs/diagram-evidence/<ID>.md`. Record:

- Original source name, URL or internal document identifier, version/date and exact pages/sections used
- Why the source may lawfully be used for this purpose; for third-party material, link the written permission and its commercial/public-display scope
- Exact engine model, arrangement and serial break checked
- Part numbers, descriptions, quantities and any technical facts independently checked
- Reviewer, review date, unresolved discrepancies and limitations
- Confirmation that the Amoot drawing was independently authored and does not trace or reproduce a third-party illustration

Do not create an evidence file with guessed values just to satisfy CI. The evidence ID must correspond to a real review record.

## Example shape (illustrative only; not a real engine drawing)

```js
{
  title: "Amoot original — lubrication group",
  group: "LUBRICATION SYSTEM",
  modelLabel: "Example engine variant",
  diagramType: "EXPLODED",
  models: ["EXAMPLE ENGINE"],
  serialPrefixes: ["ABC"],
  imageUrl: "assets/owned-diagrams/example-lubrication.svg",
  assetType: "ORIGINAL_AMOOT",
  rights: { status: "AMOOT_CREATED" },
  review: {
    status: "VERIFIED",
    evidenceRefs: ["AMOOT-TECH-REVIEW-0001"]
  },
  parts: [
    { position: "1", name: "Example component", partNumber: "000-0001", x: 42.5, y: 31.0 }
  ]
}
```

The example values above are placeholders and must never be used as product fitment, a real part number, or an engine application.

## Validation

Run:

```sh
node scripts/validate-diagram-catalog.mjs
```

The GitHub Actions workflow runs the same check for changes to the catalogue, renderer, documentation, and owned drawing assets. An empty catalogue passes structural validation but does not mean that any model-specific diagram is available.
