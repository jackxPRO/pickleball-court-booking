-- =====================================================================
--  Auto-expire pending reservations older than their hold window.
--  Run periodically with pg_cron, or call the /api/cron/expire endpoint.
-- =====================================================================
create or replace function public.expire_stale_bookings()
returns integer as $$
declare
  affected integer;
begin
  update public.bookings
     set booking_status = 'cancelled',
         payment_status = 'unpaid',
         updated_at = now()
   where booking_status = 'pending_payment'
     and expires_at is not null
     and expires_at < now();
  get diagnostics affected = row_count;
  return affected;
end;
$$ language plpgsql security definer;

-- OPTIONAL: schedule with pg_cron (requires the pg_cron extension enabled)
-- select cron.schedule('expire-pickleball-bookings', '* * * * *', $$select public.expire_stale_bookings();$$);
