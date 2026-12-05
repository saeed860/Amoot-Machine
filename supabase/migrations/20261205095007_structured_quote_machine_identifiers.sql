-- Structured machine identification fields for customer quote requests.
alter table public.quotes
  add column if not exists serial_number text,
  add column if not exists arrangement_number text,
  add column if not exists plate_ocr_text text;

comment on column public.quotes.serial_number is 'Customer-provided equipment/engine serial number; not automatically verified.';
comment on column public.quotes.arrangement_number is 'Customer-provided Caterpillar arrangement number; not automatically verified.';
comment on column public.quotes.plate_ocr_text is 'Client-side OCR text from customer plate image; unverified and editable before submission.';
