-- Private page images of the e-books, read only through the Edge Function app-open (Android app).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('app-books', 'app-books', false, 1000000, '{image/webp}')
on conflict (id) do nothing;
