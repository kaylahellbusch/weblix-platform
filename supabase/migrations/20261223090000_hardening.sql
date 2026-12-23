-- Add limits and permissions without requiring existing rows to be rewritten first.
alter table public.businesses
  add constraint businesses_name_length check (char_length(name) <= 120) not valid,
  add constraint businesses_industry_length check (char_length(industry) <= 120) not valid,
  add constraint businesses_phone_length check (phone is null or char_length(phone) <= 255) not valid,
  add constraint businesses_email_length check (email is null or char_length(email) <= 254) not valid,
  add constraint businesses_website_length check (website is null or char_length(website) <= 2048) not valid,
  add constraint businesses_city_length check (city is null or char_length(city) <= 255) not valid,
  add constraint businesses_state_length check (state is null or char_length(state) <= 255) not valid,
  add constraint businesses_reserved_subdomain_hardening check (
    subdomain is null or subdomain not in (
      'login', 'signin', 'signup', 'auth', 'account', 'accounts', 'admin',
      'support', 'help', 'billing', 'secure', 'secure-login', 'security',
      'weblix', 'status'
    )
  ) not valid;

create or replace function public.enforce_business_owner_limit()
returns trigger
language plpgsql
set search_path = ''
as $function$
declare
  inserted_owner uuid;
  business_count integer;
begin
  for inserted_owner in
    select distinct owner_id from new_rows order by owner_id
  loop
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(inserted_owner::text, 0));
    select count(*)::integer into business_count
    from public.businesses b
    where b.owner_id = inserted_owner;

    if business_count > 2000 then
      raise exception 'Business limit reached: an account may have at most 2000 businesses.'
        using errcode = 'WBL01';
    end if;
  end loop;
  return null;
end;
$function$;

drop trigger if exists businesses_enforce_owner_limit on public.businesses;
create trigger businesses_enforce_owner_limit
after insert on public.businesses
referencing new table as new_rows
for each statement
execute function public.enforce_business_owner_limit();

revoke all on public.businesses from anon;
revoke truncate, references, trigger on public.businesses from authenticated;
revoke truncate, references, trigger on public.website_content from authenticated;
