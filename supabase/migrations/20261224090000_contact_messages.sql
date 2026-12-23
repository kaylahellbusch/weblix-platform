create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  message text not null,
  is_read boolean not null default false,
  is_overflow boolean not null default false,
  created_at timestamptz not null default now(),
  constraint contact_messages_contact_method check (phone is not null or email is not null),
  constraint contact_messages_name_length check (char_length(name) between 1 and 120),
  constraint contact_messages_phone_length check (phone is null or char_length(phone) between 1 and 255),
  constraint contact_messages_email_length check (email is null or char_length(email) between 1 and 255),
  constraint contact_messages_message_length check (char_length(message) between 1 and 4000)
);

create index contact_messages_business_created_at_idx
  on public.contact_messages (business_id, created_at desc);
create index contact_messages_business_unread_idx
  on public.contact_messages (business_id, is_read)
  where not is_read;
create index contact_messages_business_unread_overflow_idx
  on public.contact_messages (business_id, created_at, id)
  where is_overflow and not is_read;

alter table public.contact_messages enable row level security;
alter table public.contact_messages force row level security;
-- New public tables can inherit default grants for authenticated. Remove every
-- table privilege before adding back the owner-only operations below.
revoke all on public.contact_messages from public, anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
grant update (is_read) on public.contact_messages to authenticated;

create policy "Owners can read contact messages"
on public.contact_messages for select to authenticated
using (exists (
  select 1 from public.businesses b
  where b.id = business_id and b.owner_id = (select auth.uid())
));

create policy "Owners can delete contact messages"
on public.contact_messages for delete to authenticated
using (exists (
  select 1 from public.businesses b
  where b.id = business_id and b.owner_id = (select auth.uid())
));

create policy "Owners can mark contact messages read"
on public.contact_messages for update to authenticated
using (exists (
  select 1 from public.businesses b
  where b.id = business_id and b.owner_id = (select auth.uid())
))
with check (exists (
  select 1 from public.businesses b
  where b.id = business_id and b.owner_id = (select auth.uid())
));

create or replace function public.submit_contact_message(
  site_subdomain text,
  visitor_name text,
  visitor_phone text,
  visitor_email text,
  visitor_message text,
  honeypot text default ''
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  target_business uuid;
  clean_name text := nullif(btrim(visitor_name, U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF'), '');
  clean_phone text := nullif(btrim(coalesce(visitor_phone, ''), U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF'), '');
  clean_email text := nullif(btrim(coalesce(visitor_email, ''), U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF'), '');
  clean_message text := nullif(btrim(visitor_message, U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF'), '');
  is_overflow_submission boolean;
begin
  -- Silently accept bots without storing their submission or consuming a rate
  -- limit. A visible rejection only teaches them how to evade the honeypot.
  if coalesce(honeypot, '') <> '' then return true; end if;
  select b.id into target_business from public.businesses b
    where b.subdomain = site_subdomain and b.published = true;
  if target_business is null then return false; end if;
  if clean_name is null or char_length(clean_name) > 120
    or char_length(clean_phone) > 255 or char_length(clean_email) > 255
    or clean_message is null or char_length(clean_message) > 4000
    or (clean_phone is null and clean_email is null) then
    return false;
  end if;

  -- Serialize submissions for one business so both limits hold under concurrency.
  perform pg_advisory_xact_lock(hashtextextended(target_business::text, 0));
  is_overflow_submission :=
    (select count(*) from public.contact_messages
      where business_id = target_business and not is_overflow
        and created_at >= now() - interval '10 minutes') >= 5
    or (select count(*) from public.contact_messages
      where business_id = target_business and not is_overflow and not is_read) >= 200;
  if is_overflow_submission then
    delete from public.contact_messages
    where id in (
      select id from (
        select id, row_number() over (order by created_at desc, id desc) as keep_rank
        from public.contact_messages
        where business_id = target_business and is_overflow and not is_read
      ) overflow_rows
      where keep_rank > 499
    );
  end if;
  insert into public.contact_messages(business_id, name, phone, email, message, is_overflow)
    values (target_business, clean_name, clean_phone, clean_email, clean_message, is_overflow_submission);
  return true;
end;
$function$;

revoke all on function public.submit_contact_message(text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.submit_contact_message(text,text,text,text,text,text) to anon, authenticated;
