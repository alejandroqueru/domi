create function public.reject_inventory_item_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if TG_OP = 'DELETE' then
    if exists (
      select 1
      from public.leases
      where id = old.lease_id
        and entry_inventory_hash is null
    ) then
      return old;
    end if;
  end if;

  raise exception 'evidence records are immutable';
end;
$$;

revoke execute on function public.reject_inventory_item_mutation() from public, anon, authenticated;

drop trigger if exists inventory_items_are_immutable on public.inventory_items;

create trigger inventory_items_are_immutable
before update or delete on public.inventory_items
for each row execute function public.reject_inventory_item_mutation();
