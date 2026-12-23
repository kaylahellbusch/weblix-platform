-- Disposable local database only; synthetic fixtures roll back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);
insert into auth.users (id) values ('81000000-0000-4000-8000-000000000001');
set local role authenticated;
select set_config('request.jwt.claim.sub', '81000000-0000-4000-8000-000000000001', true);

select throws_ok($$insert into public.businesses(owner_id, name, industry) values (auth.uid(), repeat('x', 121), 'roofing')$$, '23514', null, 'Business name length is bounded');
select throws_ok($$insert into public.businesses(owner_id, name, industry) values (auth.uid(), 'Synthetic', repeat('x', 121))$$, '23514', null, 'Industry length is bounded');
select throws_ok($$insert into public.businesses(owner_id, name, industry, phone) values (auth.uid(), 'Synthetic', 'roofing', repeat('x', 256))$$, '23514', null, 'Phone length is bounded');
select throws_ok($$insert into public.businesses(owner_id, name, industry, city) values (auth.uid(), 'Synthetic', 'roofing', repeat('x', 256))$$, '23514', null, 'City length is bounded');
select throws_ok($$insert into public.businesses(owner_id, name, industry, state) values (auth.uid(), 'Synthetic', 'roofing', repeat('x', 256))$$, '23514', null, 'State length is bounded');
select throws_ok($$insert into public.businesses(owner_id, name, industry, email) values (auth.uid(), 'Synthetic', 'roofing', repeat('x', 255))$$, '23514', null, 'Email length is bounded');
select throws_ok($$insert into public.businesses(owner_id, name, industry, website) values (auth.uid(), 'Synthetic', 'roofing', repeat('x', 2049))$$, '23514', null, 'Website length is bounded');
select throws_ok($$insert into public.businesses(owner_id, name, industry, subdomain) values (auth.uid(), 'Synthetic', 'roofing', 'login')$$, '23514', null, 'Reserved subdomains are rejected');

select lives_ok($$insert into public.businesses(owner_id, name, industry) select auth.uid(), 'Cap fixture ' || value, 'roofing' from generate_series(1, 2000) as series(value)$$, 'The owner cap permits 2000 businesses');
select throws_ok($$insert into public.businesses(owner_id, name, industry) values (auth.uid(), 'Over cap', 'roofing')$$, 'WBL01', 'Business limit reached: an account may have at most 2000 businesses.', 'The owner cap rejects the next business');

reset role;
set local role anon;
select throws_ok($$select * from public.businesses$$, '42501', null, 'Anonymous business reads are denied');
select throws_ok($$insert into public.businesses(owner_id, name, industry) values (auth.uid(), 'Anonymous', 'roofing')$$, '42501', null, 'Anonymous business writes are denied');
select * from finish();
rollback;
