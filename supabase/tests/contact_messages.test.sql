begin;
create extension if not exists pgtap with schema extensions;
select plan(43);
select ok((select relforcerowsecurity from pg_class where oid = 'public.contact_messages'::regclass), 'Contact messages force RLS');
select ok(not has_table_privilege('anon', 'public.contact_messages', 'SELECT'), 'Anon has no table grant');
select ok(not has_table_privilege('anon', 'public.contact_messages', 'INSERT'), 'Anon cannot insert directly');
select ok(has_table_privilege('authenticated', 'public.contact_messages', 'SELECT'), 'Authenticated owners can select');
select ok(has_table_privilege('authenticated', 'public.contact_messages', 'DELETE'), 'Authenticated owners can delete');
select ok(has_column_privilege('authenticated', 'public.contact_messages', 'is_read', 'UPDATE'), 'Authenticated can update is_read');
select ok(not has_column_privilege('authenticated', 'public.contact_messages', 'is_overflow', 'UPDATE'), 'Authenticated cannot update is_overflow');
select ok(not has_column_privilege('authenticated', 'public.contact_messages', 'name', 'UPDATE'), 'Authenticated cannot update message text');
select ok(not has_table_privilege('authenticated', 'public.contact_messages', 'INSERT'), 'Authenticated cannot insert directly');
select ok(not has_table_privilege('authenticated', 'public.contact_messages', 'TRUNCATE'), 'Authenticated cannot truncate');
select ok(not has_table_privilege('authenticated', 'public.contact_messages', 'REFERENCES'), 'Authenticated cannot add references');
select ok(not has_table_privilege('authenticated', 'public.contact_messages', 'TRIGGER'), 'Authenticated cannot add triggers');

insert into auth.users (id, email) values
  ('73000000-0000-4000-8000-000000000001', 'contact-owner-a@example.test'),
  ('73000000-0000-4000-8000-000000000002', 'contact-owner-b@example.test');
insert into public.businesses (id, owner_id, name, subdomain, published) values
  ('73000000-0000-4000-8000-000000000011', '73000000-0000-4000-8000-000000000001', 'Contact Roofing A', 'contact-a', true),
  ('73000000-0000-4000-8000-000000000012', '73000000-0000-4000-8000-000000000002', 'Contact Roofing B', 'contact-b', true),
  ('73000000-0000-4000-8000-000000000013', '73000000-0000-4000-8000-000000000001', 'Unpublished Roofing', 'contact-private', false);

insert into public.contact_messages (business_id, name, email, message, created_at)
select '73000000-0000-4000-8000-000000000012', 'Existing visitor ' || n, 'visitor' || n || '@example.test', 'Existing message', now() - interval '1 hour'
from generate_series(1, 200) n;

set local role anon;
select throws_ok($$select * from public.contact_messages$$, '42501', null, 'Anon cannot read contact messages');
select throws_ok($$insert into public.contact_messages(business_id, name, email, message) values ('73000000-0000-4000-8000-000000000011', 'Direct', 'direct@example.test', 'Nope')$$, '42501', null, 'Anon cannot insert contact messages');
select is(public.submit_contact_message('unknown-contact', 'Visitor', '', 'visitor@example.test', 'Hello', ''), false, 'Unknown site reveals nothing');
select is(public.submit_contact_message('contact-private', 'Visitor', '', 'visitor@example.test', 'Hello', ''), false, 'Unpublished site rejects submissions');
select is(public.submit_contact_message('contact-a', '   ', '', 'visitor@example.test', 'Hello', ''), false, 'Blank visitor name is rejected');
select is(public.submit_contact_message('contact-a', 'Visitor', '', 'visitor@example.test', '   ', ''), false, 'Blank visitor message is rejected');
set local timezone = 'Etc/GMT+12';
select is(public.submit_contact_message('contact-a', '  Trimmed visitor  ', ' 555-0100 ', ' ', '  Hello from a visitor  ', ''), true, 'Published site accepts a valid submission');
reset role;
select ok((select abs(extract(epoch from (created_at - now()))) < 60 from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000011' and name = 'Trimmed visitor'), 'Created timestamp stays within a minute of now in a non-UTC session');
set local role anon;
select is(public.submit_contact_message('contact-a', repeat('x', 121), '', 'long@example.test', 'Hello', ''), false, 'Name length is limited');
select is(public.submit_contact_message('contact-a', 'Visitor', '', '', 'Hello', ''), false, 'A contact method is required');
select is(public.submit_contact_message('contact-a', 'Bot', '', 'bot@example.test', 'Hello', 'filled'), false, 'Honeypot submissions are not reported as sent');
select is((select count(*)::int from generate_series(1, 4) n where public.submit_contact_message('contact-a', 'Visitor ' || n, '', 'visitor' || n || '@example.test', 'Hello', '')), 4, 'Five submissions per ten minutes are allowed');
select is(public.submit_contact_message('contact-a', 'Visitor 6', '', 'visitor6@example.test', 'Hello', ''), true, 'The sixth submission is accepted as overflow');
reset role;
select is((select is_overflow from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000011' and name = 'Visitor 6'), true, 'The sixth submission is marked overflow');
set local role anon;
select is(public.submit_contact_message('contact-b', 'Another visitor', '', 'another@example.test', 'Hello', ''), true, 'The unread storage limit accepts overflow');
reset role;
select is((select is_overflow from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000012' and name = 'Another visitor'), true, 'The unread-limit submission is marked overflow');

reset role;
insert into public.contact_messages (id, business_id, name, email, message, is_read, is_overflow, created_at) values
  ('73000000-0000-4000-8000-000000000101', '73000000-0000-4000-8000-000000000011', 'Old overflow', 'old@example.test', 'Old overflow', false, true, now() - interval '2 hours'),
  ('73000000-0000-4000-8000-000000000102', '73000000-0000-4000-8000-000000000011', 'Read normal', 'read-normal@example.test', 'Read normal', true, false, now() - interval '90 minutes'),
  ('73000000-0000-4000-8000-000000000103', '73000000-0000-4000-8000-000000000011', 'Read overflow', 'read-overflow@example.test', 'Read overflow', true, true, now() - interval '80 minutes');
insert into public.contact_messages (business_id, name, email, message, is_read, is_overflow, created_at)
select '73000000-0000-4000-8000-000000000011', 'Overflow ' || n, 'overflow' || n || '@example.test', 'Overflow message', false, true, now() - interval '1 hour' + n * interval '1 second'
from generate_series(1, 496) n;
set local role anon;
select is(public.submit_contact_message('contact-a', 'Last free slot', '', 'last@example.test', 'Hello', ''), true, 'The 500th busy-period message is accepted');
select is(public.submit_contact_message('contact-a', 'No room', '', 'full@example.test', 'Hello', ''), false, 'A full busy-period section rejects, counting read messages');
reset role;
select is((select count(*)::int from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000011' and is_overflow), 500, 'The busy-period section stays at 500');
select is((select count(*)::int from public.contact_messages where name = 'No room'), 0, 'A rejected message is not stored');
select is((select count(*)::int from public.contact_messages where id = '73000000-0000-4000-8000-000000000101'), 1, 'The oldest unread busy-period message is never removed');
select is((select count(*)::int from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000011' and not is_overflow), 6, 'Normal messages are unaffected');
update public.contact_messages set created_at = now() - interval '1 hour' where business_id = '73000000-0000-4000-8000-000000000011' and not is_overflow;
set local role anon;
select is(public.submit_contact_message('contact-a', 'Normal again', '', 'again@example.test', 'Hello', ''), true, 'A normal slot still accepts while the busy section is full');
reset role;
delete from public.contact_messages where name = 'Normal again';
update public.contact_messages set created_at = now() where business_id = '73000000-0000-4000-8000-000000000011' and not is_overflow;
delete from public.contact_messages where id = '73000000-0000-4000-8000-000000000101';
set local role anon;
select is(public.submit_contact_message('contact-a', 'After delete', '', 'after@example.test', 'Hello', ''), true, 'Deleting a busy-period message makes room');
reset role;
select is((select count(*)::int from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000012' and not is_overflow), 200, 'Another business normal messages are unaffected');
select is((select count(*)::int from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000012' and is_overflow), 1, 'Another business overflow messages are unaffected');

set local role authenticated;
select set_config('request.jwt.claim.sub', '73000000-0000-4000-8000-000000000001', true);
select throws_ok($$update public.contact_messages set is_overflow = true where id = '73000000-0000-4000-8000-000000000102'$$, '42501', null, 'Authenticated cannot update is_overflow');
select is((select count(*)::int from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000011'), 506, 'Owner sees accepted normal and overflow messages');
select is((select name from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000011' and name = 'Trimmed visitor'), 'Trimmed visitor', 'Stored visitor text is trimmed');
update public.contact_messages set is_read = true where business_id = '73000000-0000-4000-8000-000000000011';
select is((select count(*)::int from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000011' and not is_read), 0, 'Owner can update the read flag');
select is((select count(*)::int from public.contact_messages where business_id = '73000000-0000-4000-8000-000000000012'), 0, 'Cross-owner messages are isolated');
reset role;
select * from finish();
rollback;
