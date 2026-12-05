/* Amoot original diagram registry.
 * Only add drawings created by Amoot and supported by traceable technical evidence.
 * Never add Caterpillar site images, third-party catalog scans, scraped assets or unlicensed drawings.
 *
 * Entry schema:
 * {
 *   title, group, modelLabel, models: ["C18 MARINE"],
 *   partNumbers: ["195-0329"], serialPrefixes: ["CKH"],
 *   imageUrl: "<relative path to an Amoot-owned local drawing>",
 *   assetType: "ORIGINAL_AMOOT",
 *   rights: { status: "AMOOT_CREATED" },
 *   review: { status: "VERIFIED", evidenceRefs: ["AMOOT-TECH-REVIEW-0001"] },
 *   parts: [{ position: "1", name: "Oil line", partNumber: "195-0329", x: 50, y: 40 }]
 * }
 * The runtime refuses external image URLs, missing evidence, unreviewed records,
 * missing model/serial coverage, or records without part rows.
 */
window.AMOOT_DIAGRAM_CATALOG = window.AMOOT_DIAGRAM_CATALOG || [];
