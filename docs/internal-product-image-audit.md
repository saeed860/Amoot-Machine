# ممیزی داخلی تصاویر محصولات آموت ماشین

تاریخ بررسی: 2026-11-24

## یافته‌های فنی

- تصاویر دسته‌بندی قدیمی در پوشه `assets/` عموماً بسیار کوچک‌اند: حدود 90×80 تا 115×82 پیکسل.
- تصاویر عمومی محصول قدیمی حدود 140×108 تا 170×108 پیکسل‌اند.
- بنابراین افت وضوح فقط از CSS نیست؛ فایل مبدأ نیز وضوح کافی برای کارت‌های بزرگ و نمایشگرهای امروزی ندارد.
- قاب‌بندی سایت اصلاح شده است: تصاویر با `object-fit: contain` نمایش داده می‌شوند تا برش نخورند.
- تصاویر عمومی دسته‌بندی/گروهی نباید به‌عنوان عکس اختصاصی یک شماره فنی معرفی شوند.

## عکس‌های با تطبیق شماره فنی تأییدشده

این نگاشت در `offroad-catalog.js` اعمال شده است. URLها فقط در داده داخلی کاتالوگ قرار دارند و در کارت مشخصات به‌صورت لینک منبع نمایش داده نمی‌شوند.

| پارت‌نامبر | تطبیق تصویر | منبع تصویر | توضیح |
|---|---|---|---|
| 1R-0749 | فیلتر سوخت Cat | https://s7d2.scene7.com/is/image/Caterpillar/CM20210408-bf715-02864?scl=1 | تصویر رسمی Caterpillar |
| 1R-1808 | فیلتر روغن موتور Cat | https://i.ebayimg.com/images/g/YqIAAOSwmjZlRPWz/s-l1200.jpg | عکس فروشنده؛ شماره فنی روی محصول قابل تشخیص است |
| 100-5047 | آلترناتور 24V/50A | https://wdpart.com/cdn/shop/products/2021-06-02163227.jpg?v=1622704795 | عکس فروشنده؛ صفحه Cat وضعیت این شماره را Discontinued نشان می‌دهد، این عکس تأیید موجودی نیست |
| 6I-1346 | پمپ روغن موتور | https://www.heavydutypros.com/images/products/detail/6I1346_2.jpg | عکس فروشنده؛ شماره فنی در عنوان صفحه منبع آمده است |
| 202-4304 | گروه آیدلر زیربندی | https://caterpillar.scene7.com/is/image/Caterpillar/CM20220428-22ce0-ede45 | تصویر رسمی Caterpillar |
| 179-5922 | توربوشارژر | https://www.hydraulicbreakerhammer.com/photo/pt204183860-turbocharger_1795922_for_excavator_cat_980c_980g_part_number_179_5922.jpg | عکس فروشنده با شماره فنی دقیق در عنوان صفحه |
| 223-9250 | مجموعه سرسیلندر | https://industriemarine.com/images/thumbs/008/0088680_45135_510.jpeg | عکس فروشنده با تطبیق شماره فنی در عنوان صفحه |
| 125-3537 | گروه آیدلر | https://caterpillar.scene7.com/is/image/Caterpillar/CM20220428-29938-02375?fmt=WebP&hei=960&iccembed=0&layer=COMP&op_sharpen=0&op_usm=1%2C1%2C6%2C0&printres=72&qlt=88%2C1&resmode=sharp2&wid=960 | تصویر رسمی Caterpillar |
| 226-7683 | آلترناتور 24V | https://advancedtruckparts.com/cdn/shop/files/10r-9095-cat-24-volts-alternator-advanced-truck-parts-48695_1200x1200.jpg?v=1755233460 | عکس فروشنده؛ شماره فنی روی بدنه قابل مشاهده است |

## سیاست ادامه کار

1. عکس فقط وقتی به SKU متصل می‌شود که شماره فنی/شرح قطعه با منبع تصویری قابل تطبیق باشد.
2. تصویر یک قطعه مشابه یا صرفاً هم‌گروه، عکس اختصاصی محصول تلقی نمی‌شود.
3. تصاویر عمومی موجود تا زمان یافتن تصویر دقیق، صرفاً نقش تصویر گروه قطعه را دارند.
4. تصویر فروشنده، وضعیت موجودی، اصالت کالا یا سازگاری فنی را اثبات نمی‌کند.
5. برای توسعه نگاشت تصاویر، ابتدا منابع رسمی Cat و سپس فروشندگان تخصصی با شماره فنی دقیق بررسی شوند.


## Homepage hero carousel image sources (2026-11-24)

The homepage hero keeps the existing local image `assets/hero-excavator.jpg` as slide 1. All three non-original hero slides are now stored locally under assets/; the homepage no longer requests these hero images from external hosts.

- Slide 2 — Iran Khazar jack-up drilling rig, Wikimedia Commons: https://commons.wikimedia.org/wiki/File:Jack-up-rig-in-the-caspian-sea.JPG — CC BY-SA 3.0 (and GFDL notice on file page); attribution to the source as documented there. Locally vendored as assets/hero-jackup-rig.jpg (resized Wikimedia file).
- Slide 3 — OSV Cape Cod, Wikimedia Commons: https://commons.wikimedia.org/wiki/File:OSV_Cape_Cod.jpg — CC0 1.0, author GuavaTrain. Locally vendored as assets/hero-supply-vessel.jpg (resized Wikimedia file).
- Slide 4 — Cat 3516 industrial diesel engine, official Caterpillar Scene7 media: https://www.cat.com/en_GB/products/new/power-systems/industrial/industrial-diesel-engines/18397893.html and https://s7d2.scene7.com/is/image/Caterpillar/C831222 — Replaced for local hosting with a Wikimedia Commons photograph of a Caterpillar 3516B XQ2000 power module, locally vendored as assets/hero-cat-3516b.jpg.

The carousel fades between slides and retains its 5.5-second automatic rotation plus manual controls. External image delivery still depends on the source hosts; for fully self-hosted operation, obtain and commit the licensed image binaries with their attribution records.


## Local hero asset attribution (2026-11-24)

- `assets/hero-jackup-rig.jpg` — Iran Khazar jack-up rig, source: [Wikimedia Commons file page](https://commons.wikimedia.org/wiki/File:Jack-up-rig-in-the-caspian-sea.JPG), CC BY-SA 3.0; attribution/source as listed on the Commons page (www.dragonoil.com). Changes: resized for web delivery.
- `assets/hero-supply-vessel.jpg` — OSV Cape Cod, source: [Wikimedia Commons file page](https://commons.wikimedia.org/wiki/File:OSV_Cape_Cod.jpg), CC0 1.0, author GuavaTrain. Changes: resized for web delivery.
- `assets/hero-cat-3516b.jpg` — Caterpillar 3516B XQ2000 power module, source: [Wikimedia Commons file page](https://commons.wikimedia.org/wiki/File:Caterpillar_3516B_-_XQ2000_Power_Module.JPG), CC BY-SA 3.0, author StcudorPrewoP. Changes: resized for web delivery.

The original first-slide image remains local at `assets/hero-excavator.jpg`. Product-SKU photographs sourced from third-party sellers/manufacturer media remain separately documented above and are not included in this hero-image migration.


## Exact-SKU official Caterpillar image additions (2026-11-28)

The following five product image URLs were added to `verifiedPartImages` after fetching the matching official Cat Parts Store product pages. The page heading, part number, and product image were checked together; these are exact-SKU matches, not category placeholders.

| Part number | Cat product description | Official source page | Image asset |
|---|---|---|---|
| 193-0980 | 2 Section Basic Gear Pump | https://parts.cat.com/en/catcorp/product/193-0980 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20210817-4cc68-3e267 |
| 558-2101 | Pinion-Circle Drive | https://parts.cat.com/en/catcorp/product/558-2101 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20201019-c2af1-79b6c |
| 172-7767 | Water Pump used in Engine | https://parts.cat.com/en/catcorp/product/172-7767 | https://caterpillar.scene7.com/is/image/Caterpillar/C10533255 |
| 134-0467 | PUMP GP-INJ | https://parts.cat.com/en/catcorp/product/134-0467 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20170508-76204-57647 |
| 7W-1713 | Oil Cooler Core | https://parts.cat.com/en/catcorp/product/7W-1713 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20201123-2f512-06954 |

These official image URLs identify the part shown on the corresponding Cat product page. They do not establish local stock, sale condition, price, or fitment for a particular machine; equipment compatibility must still be checked by serial number and configuration. Review Caterpillar image-use terms before commercial redistribution.


## Additional exact-SKU product image mappings (2026-11-28, batch 2)

| Part number | Product match | Source page | Image source | Verification |
|---|---|---|---|---|
| 4P-2942 | Camshaft Kit | https://parts.cat.com/en/catcorp/product/4P-2942 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20150701-29795-53038 | Official Cat product page title and image match the SKU |
| 8N-7005 | Fuel Valve Nozzle | https://parts.cat.com/en/catcorp/product/8N-7005 | https://caterpillar.scene7.com/is/image/Caterpillar/C10543220 | Official Cat product page title, description and image match the SKU |
| 9R-7710 | Frame Assembly | https://irondt.com/product/9r7710/ | https://pim.irondt.com:8443/ec/images/1/product/2d/32/176168-9r7710.webp | Specialist supplier page title and primary product image explicitly identify 9R7710 |

The Cat Parts Store pages for 9R-7710, 6G-5533 and 8J-6155 returned a generic fallback image while marking the parts discontinued; those fallback images were deliberately rejected. The 8J6155 source found at 777parts is a parts diagram, not a product photograph, and was not mapped. 6G5533 remains without a new image until a product-specific image can be verified. Image presence does not imply availability or fitment.


## Exact-SKU official Caterpillar image additions (2026-11-28, batch 3)

| Part number | Cat product description | Official Cat product page | Official image |
|---|---|---|---|
| 4W-5405 | Oil Cooler Core | https://parts.cat.com/en/catcorp/product/4W-5405 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20201225-e9ee7-9d746 |
| 9G-9175 | 670mm OD Final Drive Carrier | https://parts.cat.com/en/catcorp/product/9G-9175 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20200529-ad5b1-079ac |
| 352-0211 | Pump Group-Water | https://parts.cat.com/en/catcorp/product/352-0211 | https://caterpillar.scene7.com/is/image/Caterpillar/C10539024 |
| 360-8960 | Engine Fuel Filter Element | https://parts.cat.com/en/catcorp/product/360-8960 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20180403-40211-08659 |

Each page returned HTTP 200 and its exact part-number heading plus the mapped image. These are official Cat-hosted image assets; image presence is not a stock, price, condition, or machine-fitment claim.


## Exact-SKU official Cat image additions — P1 batch 001 (2026-12-01)

The following images were linked directly from the matching Cat Parts Store product pages. The image preview was checked against the listed part type before updating the catalog. The SQL migrations only fill empty image fields; existing images are preserved.

| Part number | Product | Official source page | Scene7 image asset |
|---|---|---|---|
| 236-0957 | Fuel injector group | https://parts.cat.com/en/catcorp/product/236-0957 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20220308-e8f4d-168bc |
| 240-8297 | One-section gear fuel pump | https://parts.cat.com/en/catcorp/product/240-8297 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20230306-8f8a9-6e3e7 |
| 241-9059 | Variable-geometry turbocharger | https://parts.cat.com/en/catcorp/product/241-9059 | https://caterpillar.scene7.com/is/image/Caterpillar/C10536002 |
| 276-8307 | Fuel injector group | https://parts.cat.com/en/catcorp/product/276-8307 | https://caterpillar.scene7.com/is/image/Caterpillar/C10870072 |
| 261-3450 | Connecting-rod bearing | https://parts.cat.com/en/catcorp/product/261-3450 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20151008-50647-25634 |
| 324-0532 | Fuel-injection pump group | https://parts.cat.com/en/catcorp/product/324-0532 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20151008-52188-18821 |

Images were not assigned to 094-9131, 094-9132, 094-9133, 096-8468, 107-3669, 107-4166, or 109-5331 in this pass: Cat pages either showed fallback imagery or the available search result did not provide a sufficiently verifiable exact-SKU product photograph. The 0R-2657 aftermarket supplier image carries an explicit disclaimer that the reference image may differ from the delivered part, so it was also rejected. Image presence does not establish inventory, price, condition, or fitment; check the engine serial number and arrangement.


### Additional verified image — 131-7123

| Part number | Product | Official source page | Scene7 image asset |
|---|---|---|---|
| 131-7123 | Sleeve bearing, 63.70mm ID | https://parts.cat.com/en/catcorp/product/131-7123 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20240506-489ac-e80ac |

The matching Cat page identifies the part as a sleeve bearing and the linked image preview shows the corresponding cylindrical sleeve. The blank unprefixed product/catalog record was filled. The existing image on the separate CAT-131-7123 legacy row was preserved rather than overwritten.


## Remote image URL health audit

The SEO catalog build now checks each unique product hero-image URL using HTTP HEAD and a one-byte ranged GET fallback. It records the HTTP result, content type, redirect target, and all SKUs using that URL in research/image-audit/remote-image-health.csv, with aggregate counts in research/image-audit/remote-image-health-summary.json. This verifies network availability and image MIME type only; visual part identity and fitment still require separate review.


### Independent supplier image — 166-0149

| Part number | Product | Source page | Image evidence |
|---|---|---|---|
| 166-0149 | Fuel injector group | https://www.heavyequipmentcorporation.com/Caterpillar-Genuine-166-0149-p.html | https://www.heavyequipmentcorporation.com/Uploads/pro/Caterpillar-Genuine-166-0149.771.3-1.jpg |

The displayed photograph shows the injector assembly together with a carton label carrying the exact 166-0149 part number. This is an independent supplier reference image, not a Caterpillar-hosted asset. Only empty product/catalog image fields were filled; the existing A&S Machinery image record was preserved. The image does not verify condition, stock, or machine fitment.


## Filter catalog first-page audit — 1 Dec 2026

A part-number-by-part-number review was completed for the first 50 entries in the generated filter category page, in the same order customers encounter them. The evidence ledger is `research/image-audit/filter-homepage-priority-first-50.csv`.

- 40 entries currently render an image: 39 use direct Caterpillar Scene7 assets and one (112-6521) uses an All Parts Machinery image, not Cat.
- 10 entries do not currently render a usable Cat image on Amoot. Seven Cat pages (077-4517, 077-8813, 095-4109, 098-1897, 117-1205, 119-2978, 120-8758) expose no usable primary product photo or only a fallback/related thumbnail. Three Cat pages (11R-2025, 11R-2108, 120-8838) advertise product images but their exact Scene7 asset URLs could not yet be extracted.
- Do not substitute a neighbouring part's image (for example 11R-2024 for 11R-2025), a generic fallback image, or a third-party image while labelling it as a Cat image.
- 112-6521 is specifically flagged because the current Amoot image is an All Parts Machinery photo while Cat's product page shows fallback-image. It is not counted as a verified Cat image.
- 077-4517, 077-8813, 095-4109, 098-1897, 117-1205, 119-2978 and 120-8758 require a Cat image to become available or a further official source path; no replacement was fabricated.

Official Cat pages were checked by exact part number. Product fitment is not inferred from the image; Cat itself requires equipment/serial matching for fitment confirmation. This pass is an image-source audit only and does not alter stock, price, or interchangeability.


### Official Cat image replacement — 145-2513

| Part number | Product | Cat product page | Exact linked Scene7 image |
|---|---|---|---|
| 145-2513 | Oil Filter Bypass Valve | https://parts.cat.com/en/catcorp/product/145-2513 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20240508-5c37c-3dbc8 |

The Cat product page's image links identify the exact image as part of the 145-2513 product gallery. The prior MechSC third-party image was replaced on all normalized 145-2513 product/catalog rows with this Cat-hosted asset. The image mapping does not establish machine fitment; confirm serial number and arrangement.


### Remove non-Cat image — 112-6521

Cat's exact product page for 112-6521 returns a fallback image rather than a product photo. The previously displayed All Parts Machinery image was therefore removed from all normalized 112-6521 product/catalog rows; the item remains without a photo until Cat publishes an official image. This avoids presenting a third-party photo as a Cat image.


### Exact Cat image URLs recovered — 11R-2025, 11R-2108, 120-8838

The first-page gaps for these three SKUs are now filled from image links explicitly labelled with the exact part number in Cat Parts Store pages:

| SKU | Official Cat image |
|---|---|
| 11R-2025 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20170508-76204-57647?fmt=webp&hei=384&wid=384 |
| 11R-2108 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20190701-01910-5f23a |
| 120-8838 | https://caterpillar.scene7.com/is/image/Caterpillar/CM20251118-d4c9e-9d581 |

The images were linked into both `products` and normalized `part_catalog` rows. The 11R-2025 image was taken from Cat's compare-alternate image link explicitly labelled 11R-2025; 11R-2108 and 120-8838 were taken from their exact Cat product galleries. After removing the non-Cat 112-6521 image, the first 50 now have 42 Cat Scene7 images and 8 entries still lacking an official Cat photo/usable image. The remaining gaps are 077-4517, 077-8813, 095-4109, 098-1897, 117-1205, 119-2978, 120-8758, and 112-6521.


## Filter priority batch 051–100

The next 50 filter category entries (ranks 51–100) were checked against exact Cat part-number pages. 49 already display Cat Scene7 imagery; 145-2513 was corrected by replacing the third-party MechSC photo with the exact Cat gallery asset; 147-3314 has no product photo on the official Cat page and remains without a fabricated image. The detailed ledger is `research/image-audit/filter-homepage-priority-051-100.csv`.

Across the first 100 filter entries, 91 now have Cat-hosted Scene7 image URLs and 9 remain without an official Cat photo: 077-4517, 077-8813, 095-4109, 098-1897, 112-6521, 117-1205, 119-2978, 120-8758, and 147-3314. The Cat page for 112-6521 returns fallback-image, so the previous third-party photo was removed rather than misrepresented as a Cat image.


### Official Cat image — 151-7735

Cat's exact product page identifies 151-7735 as Air Cleaner Element and Cover and provides a product gallery. The image link labelled 151-7735 resolves to:

https://caterpillar.scene7.com/is/image/Caterpillar/CM20230504-edd87-f4c07

This image was applied to the normalized product/catalog rows. Two nearby missing-photo items were also checked: 148-8281 has no product image exposed on its Cat page; 149-7880 explicitly returns fallback-image and remains without a fabricated photo.


## Filter priority batch 101–110

The next ten filter records were checked one by one against Cat. Seven already had Cat Scene7 images; 151-7735 now has its exact official Cat gallery image; 148-8281 has no product gallery image; and 149-7880 explicitly returns Cat's fallback-image. See `research/image-audit/filter-homepage-priority-101-110.csv`.


## Filter priority batch 111–130

The next 20 records were checked against exact Cat pages. Two missing images were added from the exact Cat galleries: 163-7833 (Indicator Assembly) and 164-0302 (Fuel Filter Tube Assembly). The non-Cat A&S Machinery photo for 160-4372 was removed because Cat's exact page has no product gallery photo. Cat exposes no image for 159-2967; 162-9754 has an exact-SKU Cat image in a localized page, but the direct Scene7 asset still needs extraction. Full ledger: `research/image-audit/filter-homepage-priority-111-130.csv`.


### Official Cat image — 1N-3132

The 1N-3132 engine-oil-filter gasket image was recovered from the exact part-number image link in Cat's 141-1567 official kit contents page and applied to the normalized product/catalog records:

https://caterpillar.scene7.com/is/image/Caterpillar/CM20230308-4b0c3-92c81

In the same priority range, Cat's Arabic page lists four product images for 195-3758, but the exact Scene7 URLs remain unresolved. No exact Cat product page or photo surfaced for 197-6007. Full audit: `research/image-audit/filter-homepage-priority-171-190.csv`.
