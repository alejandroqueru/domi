create function public.reject_evidence_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'evidence records are immutable';
end;
$$;

revoke execute on function public.reject_evidence_change() from public, anon, authenticated;
--> statement-breakpoint
create trigger inventory_items_are_immutable
before update or delete on public.inventory_items
for each row execute function public.reject_evidence_change();
--> statement-breakpoint
create trigger claim_evidence_is_immutable
before update or delete on public.claim_evidence
for each row execute function public.reject_evidence_change();
--> statement-breakpoint
create trigger payment_receipts_are_immutable
before update or delete on public.payment_receipts
for each row execute function public.reject_evidence_change();
--> statement-breakpoint
insert into storage.buckets (id, name, public)
values
  ('property-photos', 'property-photos', false),
  ('evidence', 'evidence', false)
on conflict (id) do nothing;
