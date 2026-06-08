create extension if not exists "pgcrypto";

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  description text default '',
  event_date date not null,
  status text not null default 'draft',
  created_at timestamptz not null default now()
);

create table if not exists participants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null,
  email text default '',
  student_id text default '',
  created_at timestamptz not null default now()
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  event_id uuid not null references events(id) on delete cascade,
  participant_id uuid not null references participants(id) on delete cascade,
  status text not null check (status in ('present', 'absent')),
  marked_at timestamptz not null default now(),
  unique (event_id, participant_id)
);

create table if not exists certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  event_id uuid not null references events(id) on delete cascade,
  participant_id uuid not null references participants(id) on delete cascade,
  attendance_id uuid references attendance(id) on delete set null,
  certificate_id text not null unique,
  status text not null default 'generated',
  generated_at timestamptz not null default now(),
  unique (event_id, participant_id)
);

create index if not exists participants_event_id_idx on participants(event_id);
create index if not exists attendance_event_id_idx on attendance(event_id);
create index if not exists certificates_certificate_id_idx on certificates(certificate_id);
create index if not exists certificates_event_id_idx on certificates(event_id);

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
