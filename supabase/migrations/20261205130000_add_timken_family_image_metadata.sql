-- Timken official family-representative image metadata.
-- No image URL, price, stock, fitment, or product description is changed.
alter table public.products add column if not exists image_source_type text, add column if not exists image_match_level text, add column if not exists image_source_url text, add column if not exists image_source_note text;
alter table public.part_catalog add column if not exists image_source_type text, add column if not exists image_match_level text, add column if not exists image_source_url text, add column if not exists image_source_note text;
with assets(image_url,note) as (values
('https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg','Official Timken single-row tapered roller bearing TS family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/timken-ETP-cylindrical-roller-bearing-with-polymer-cage-NU216ETPC3-facing-left.jpg','Official Timken ETP polymer-cage cylindrical roller bearing family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Single-Row-CRB-EJ-Steel-Cage-Product-Image.jpg','Official Timken EJ steel-cage single-row cylindrical roller bearing family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Timken_BB_DGBB_6000_open_6315-C3_Z17-A.jpg','Official Timken open deep-groove ball bearing family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Timken_BB_DGBB_6000_2RS_6205-2RS_Z17-A.jpg','Official Timken sealed deep-groove ball bearing family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg','Official Timken steel-cage spherical roller bearing EJW33 family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Timken_SRB_Brass-EMW33.jpg','Official Timken brass-cage spherical roller bearing EMW33 family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Housed_Unit_U-Series_UCT305.JPG','Official Timken UCT take-up mounted bearing unit family representative image; illustrative, not exact SKU.')
)
update public.products p set image_source_type=coalesce(nullif(p.image_source_type,''),'MANUFACTURER_OFFICIAL'), image_match_level=coalesce(nullif(p.image_match_level,''),'FAMILY_REPRESENTATIVE'), image_source_url=coalesce(nullif(p.image_source_url,''),a.image_url), image_source_note=coalesce(nullif(p.image_source_note,''),a.note), updated_at=now()
from assets a where p.image_url=a.image_url and (p.image_match_level is null or p.image_match_level='');
with assets(image_url,note) as (values
('https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg','Official Timken single-row tapered roller bearing TS family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/timken-ETP-cylindrical-roller-bearing-with-polymer-cage-NU216ETPC3-facing-left.jpg','Official Timken ETP polymer-cage cylindrical roller bearing family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Single-Row-CRB-EJ-Steel-Cage-Product-Image.jpg','Official Timken EJ steel-cage single-row cylindrical roller bearing family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Timken_BB_DGBB_6000_open_6315-C3_Z17-A.jpg','Official Timken open deep-groove ball bearing family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Timken_BB_DGBB_6000_2RS_6205-2RS_Z17-A.jpg','Official Timken sealed deep-groove ball bearing family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg','Official Timken steel-cage spherical roller bearing EJW33 family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Timken_SRB_Brass-EMW33.jpg','Official Timken brass-cage spherical roller bearing EMW33 family representative image; illustrative, not exact SKU.'),
('https://cad.timken.com/ImgMedium/Housed_Unit_U-Series_UCT305.JPG','Official Timken UCT take-up mounted bearing unit family representative image; illustrative, not exact SKU.')
)
update public.part_catalog c set image_source_type=coalesce(nullif(c.image_source_type,''),'MANUFACTURER_OFFICIAL'), image_match_level=coalesce(nullif(c.image_match_level,''),'FAMILY_REPRESENTATIVE'), image_source_url=coalesce(nullif(c.image_source_url,''),a.image_url), image_source_note=coalesce(nullif(c.image_source_note,''),a.note), source_name=coalesce(nullif(c.source_name,''),'Timken official CAD catalog'), source_url=coalesce(nullif(c.source_url,''),'https://cad.timken.com/'), source_note=coalesce(nullif(c.source_note,''),a.note), updated_at=now()
from assets a where c.image_url=a.image_url and (c.image_match_level is null or c.image_match_level='');
comment on column public.products.image_match_level is 'VERIFIED_EXACT_SKU or FAMILY_REPRESENTATIVE; family images are illustrative, not exact SKU photos.';
comment on column public.part_catalog.image_match_level is 'VERIFIED_EXACT_SKU or FAMILY_REPRESENTATIVE; family images are illustrative, not exact SKU photos.';
