-- ANVIX: User Credits System (1,000 starting credits; 200/image, 250/video => 4-5 free checks)
-- Run this in Supabase Dashboard -> SQL Editor

alter table public.profiles
  add column if not exists credits integer not null default 1000;

update public.profiles
  set credits = 1000
  where credits is null;

-- Ensure every newly signed up user starts with 1000 credits
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, credits)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    1000
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Atomic credit deduction RPC for authenticated users
create or replace function public.deduct_user_credits(p_amount integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_new_credits integer;
begin
  if v_user_id is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'INVALID_CREDIT_AMOUNT';
  end if;

  update public.profiles
    set credits = credits - p_amount
    where id = v_user_id
      and credits >= p_amount
    returning credits into v_new_credits;

  if v_new_credits is null then
    raise exception 'INSUFFICIENT_CREDITS';
  end if;

  return v_new_credits;
end;
$$;

grant execute on function public.deduct_user_credits(integer) to authenticated;
