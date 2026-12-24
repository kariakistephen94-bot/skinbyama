-- The company that makes each product (the store sells many brands). Empty when not set.
alter table public.products add column if not exists brand text not null default '' check (length(brand) <= 60);
notify pgrst, 'reload schema';
