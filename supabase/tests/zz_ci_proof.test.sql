begin;
select plan(1);
select ok(false, 'deliberate failure to prove CI goes red');
select * from finish();
rollback;
