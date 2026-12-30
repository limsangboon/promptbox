create table public.prompts (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references auth.users on delete cascade,
 title text not null check(length(trim(title)) between 1 and 100),
 body text not null check(length(trim(body)) between 1 and 20000),
 title_en text not null default '' check(length(title_en) <= 100),
 body_en text not null default '' check(length(body_en) <= 20000),
 category text not null check(category in ('카페','유튜브','블로그','연기','강의','개발')),
 favorite boolean not null default false,
 created_at timestamptz default now() not null
);
alter table public.prompts enable row level security;
grant select,insert,update,delete on public.prompts to authenticated;
create policy own_prompts on public.prompts for all to authenticated
using (owner = auth.uid()) with check (owner = auth.uid());
