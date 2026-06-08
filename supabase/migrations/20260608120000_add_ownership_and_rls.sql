alter table if exists events
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table if exists participants
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table if exists attendance
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table if exists certificates
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

update events set user_id = auth.uid() where user_id is null;
update participants set user_id = auth.uid() where user_id is null;
update attendance set user_id = auth.uid() where user_id is null;
update certificates set user_id = auth.uid() where user_id is null;

alter table events alter column user_id set default auth.uid();
alter table participants alter column user_id set default auth.uid();
alter table attendance alter column user_id set default auth.uid();
alter table certificates alter column user_id set default auth.uid();

alter table events alter column user_id set not null;
alter table participants alter column user_id set not null;
alter table attendance alter column user_id set not null;
alter table certificates alter column user_id set not null;

alter table events enable row level security;
alter table participants enable row level security;
alter table attendance enable row level security;
alter table certificates enable row level security;

drop policy if exists "events_select_own" on events;
drop policy if exists "events_insert_own" on events;
drop policy if exists "events_update_own" on events;
drop policy if exists "events_delete_own" on events;
create policy "events_select_own" on events
  for select
  using (auth.uid() = user_id);
create policy "events_insert_own" on events
  for insert
  with check (auth.uid() = user_id);
create policy "events_update_own" on events
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy "events_delete_own" on events
  for delete
  using (auth.uid() = user_id);

drop policy if exists "participants_select_own" on participants;
drop policy if exists "participants_insert_own" on participants;
drop policy if exists "participants_update_own" on participants;
drop policy if exists "participants_delete_own" on participants;
create policy "participants_select_own" on participants
  for select
  using (
    auth.uid() = user_id
    and exists (
      select 1 from events e
      where e.id = participants.event_id
        and e.user_id = auth.uid()
    )
  );
create policy "participants_insert_own" on participants
  for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from events e
      where e.id = participants.event_id
        and e.user_id = auth.uid()
    )
  );
create policy "participants_update_own" on participants
  for update
  using (
    auth.uid() = user_id
    and exists (
      select 1 from events e
      where e.id = participants.event_id
        and e.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from events e
      where e.id = participants.event_id
        and e.user_id = auth.uid()
    )
  );
create policy "participants_delete_own" on participants
  for delete
  using (
    auth.uid() = user_id
    and exists (
      select 1 from events e
      where e.id = participants.event_id
        and e.user_id = auth.uid()
    )
  );

drop policy if exists "attendance_select_own" on attendance;
drop policy if exists "attendance_insert_own" on attendance;
drop policy if exists "attendance_update_own" on attendance;
drop policy if exists "attendance_delete_own" on attendance;
create policy "attendance_select_own" on attendance
  for select
  using (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = attendance.event_id
        and p.id = attendance.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
  );
create policy "attendance_insert_own" on attendance
  for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = attendance.event_id
        and p.id = attendance.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
  );
create policy "attendance_update_own" on attendance
  for update
  using (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = attendance.event_id
        and p.id = attendance.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = attendance.event_id
        and p.id = attendance.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
  );
create policy "attendance_delete_own" on attendance
  for delete
  using (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = attendance.event_id
        and p.id = attendance.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
  );

drop policy if exists "certificates_select_own" on certificates;
drop policy if exists "certificates_insert_own" on certificates;
drop policy if exists "certificates_update_own" on certificates;
drop policy if exists "certificates_delete_own" on certificates;
create policy "certificates_select_own" on certificates
  for select
  using (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = certificates.event_id
        and p.id = certificates.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
  );
create policy "certificates_insert_own" on certificates
  for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = certificates.event_id
        and p.id = certificates.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
    and (
      attendance_id is null
      or exists (
        select 1
        from attendance a
        where a.id = certificates.attendance_id
          and a.event_id = certificates.event_id
          and a.participant_id = certificates.participant_id
          and a.user_id = auth.uid()
      )
    )
  );
create policy "certificates_update_own" on certificates
  for update
  using (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = certificates.event_id
        and p.id = certificates.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = certificates.event_id
        and p.id = certificates.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
    and (
      attendance_id is null
      or exists (
        select 1
        from attendance a
        where a.id = certificates.attendance_id
          and a.event_id = certificates.event_id
          and a.participant_id = certificates.participant_id
          and a.user_id = auth.uid()
      )
    )
  );
create policy "certificates_delete_own" on certificates
  for delete
  using (
    auth.uid() = user_id
    and exists (
      select 1
      from events e
      join participants p on p.event_id = e.id
      where e.id = certificates.event_id
        and p.id = certificates.participant_id
        and e.user_id = auth.uid()
        and p.user_id = auth.uid()
    )
  );
