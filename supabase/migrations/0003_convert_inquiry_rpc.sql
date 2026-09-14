-- NEOSTUDIO — convert_inquiry RPC
-- Atomic conversion of an inquiry to a client workspace.
-- Safe to re-run.

create or replace function public.convert_inquiry(
  p_inquiry_id uuid,
  p_team_id uuid,
  p_member_id uuid
) returns uuid language plpgsql as $$
declare
  v_inquiry record;
  v_client_id uuid;
begin
  -- Lock the inquiry row to prevent concurrent conversion
  select * into v_inquiry
  from public.inquiries
  where id = p_inquiry_id
  for update;

  if not found then
    raise exception 'Inquiry not found';
  end if;

  if v_inquiry.converted_client_id is not null then
    raise exception 'This inquiry has already been converted to a client';
  end if;

  -- Create the client record
  insert into public.clients (
    team_id,
    name,
    company,
    contact_email,
    status,
    accent_color,
    notes,
    created_by
  ) values (
    p_team_id,
    v_inquiry.name,
    v_inquiry.company,
    v_inquiry.email,
    'lead',
    'acid',
    concat(
      'Converted from inquiry.',
      chr(10), 'Budget: ', coalesce(v_inquiry.budget, 'N/A'),
      chr(10), 'Message: ', v_inquiry.message
    ),
    p_member_id
  ) returning id into v_client_id;

  -- Link back to the inquiry
  update public.inquiries
  set converted_client_id = v_client_id
  where id = p_inquiry_id;

  return v_client_id;
end $$;