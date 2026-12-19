begin;
-- O plano público não tem vencimento, período de teste ou transação de pagamento.
insert into public.access_plans(code,name,months,price_cents,active)
 values('gratuito','Jornada gratuita',12,0,true);
alter table public.access_plans add constraint free_is_free check(code<>'gratuito' or (price_cents is not distinct from 0 and trial_days=0 and promotional_cents is null));

create function private.open_free_access() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.origin='direct' and new.status='past_due' and exists(select 1 from public.access_plans where id=new.plan_id and code='gratuito' and active) then
  new.status:='active';
 end if; return new;
end;$$;
revoke all on function private.open_free_access() from public,anon,authenticated;
create trigger free_enrollment before insert on public.subscriptions for each row execute function private.open_free_access();

create function private.free_registration_open() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from private.registration_settings where singleton and enabled)
 and exists(select from public.access_plans where code='gratuito' and active and price_cents=0 and trial_days=0);
$$;
create function public.free_registration_open() returns boolean language sql stable security invoker set search_path='' as $$
 select private.free_registration_open();
$$;
revoke all on function private.free_registration_open(),public.free_registration_open() from public;
grant execute on function private.free_registration_open(),public.free_registration_open() to anon,authenticated;
-- A criação da identidade pelo provedor não é consentimento para abrir a jornada.
create function private.start_my_journey(p_name text,p_due date,p_last date,p_code text,p_terms text,p_privacy text,p_sensitive boolean)
 returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); c uuid; pid uuid; d date:=coalesce(p_due,p_last+280); plan uuid; begin
 if not coalesce((select enabled from private.registration_settings where singleton),false)
 or not exists(select 1 from auth.users a where id=u and to_jsonb(a)->>'email_confirmed_at' is not null)
 or private.is_superadmin() or exists(select from public.clinic_memberships where user_id=u and role<>'patient') then raise exception 'Acesso indisponível';end if;
 perform 1 from public.profiles where user_id=u for update;
 if not found or exists(select from public.pregnancies where user_id=u and status='active') then raise exception 'Confira sua jornada';end if;
 if p_terms is distinct from '2026-09-06' or p_privacy is distinct from '2026-09-06' or p_sensitive is not true then raise exception 'Consentimentos obrigatórios';end if;
 if p_name is null or length(trim(p_name)) not between 2 and 160 or (p_due is null)=(p_last is null) or d<current_date-42 or d>current_date+294 or p_last>current_date then raise exception 'Dados inválidos';end if;
 if nullif(trim(p_code),'') is not null then
  c:=private.redeem_partner(p_code,u);
  if not exists(select 1 from public.subscriptions where user_id=u and sponsor_id=c and status='sponsored' and (ends_at is null or ends_at>now())) then raise exception 'Patrocínio indisponível'; end if;
 else
  select id into strict plan from public.access_plans where code='gratuito' and active;
  insert into public.subscriptions(user_id,plan_id,status,origin) values(u,plan,'active','direct') on conflict(user_id) do nothing;
  if not private.personal_access() then raise exception 'Acesso indisponível';end if;
 end if;
 update public.profiles set full_name=trim(p_name) where user_id=u;
 insert into public.pregnancies(clinic_id,user_id,display_name,due_date,last_menstrual_period) values(c,u,trim(p_name),d,p_last) returning id into pid;
 insert into public.consent_records(clinic_id,user_id,document,version) values(c,u,'terms',p_terms),(c,u,'privacy',p_privacy),(c,u,'sensitive_data',p_privacy) on conflict do nothing;
 return pid;
end;$$;
create function public.start_my_journey(p_name text,p_due date,p_last date,p_code text,p_terms text,p_privacy text,p_sensitive boolean)
 returns uuid language sql security invoker set search_path='' as $$select private.start_my_journey(p_name,p_due,p_last,p_code,p_terms,p_privacy,p_sensitive);$$;
revoke all on function private.start_my_journey(text,date,date,text,text,text,boolean),public.start_my_journey(text,date,date,text,text,text,boolean) from public,anon;
grant execute on function private.start_my_journey(text,date,date,text,text,text,boolean),public.start_my_journey(text,date,date,text,text,text,boolean) to authenticated;

create or replace function private.community_access() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and private.can_write_journey()
 and not exists(select 1 from public.community_bans where user_id=auth.uid() and (until_at is null or until_at>now()))
 and exists(select 1 from public.pregnancies p where p.user_id=auth.uid() and p.status='active' and private.owns_journey(p.id) and private.feature_enabled('community',p.clinic_id));
$$;

-- Agenda da titular; operadores, patrocinadores e acompanhantes não têm acesso.
create table public.journey_reminders(
 id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid(), pregnancy_id uuid not null,
 title text not null check (length(trim(title)) between 1 and 90),
 starts_at timestamptz not null check(isfinite(starts_at)), created_at timestamptz not null default now(),
 foreign key(pregnancy_id,user_id) references public.pregnancies(id,user_id) on delete cascade,
 unique(pregnancy_id,starts_at)
);
create index reminders_owner on public.journey_reminders(user_id,starts_at);
create index reminders_date on public.journey_reminders(starts_at);
alter table public.journey_reminders enable row level security;
revoke all on public.journey_reminders from anon,authenticated;
grant select,delete,insert(pregnancy_id,title,starts_at),update(title,starts_at) on public.journey_reminders to authenticated;
create policy agenda_owner on public.journey_reminders for all to authenticated
 using(user_id=auth.uid() and private.owns_journey(pregnancy_id))
 with check(user_id=auth.uid() and private.can_write_journey() and private.owns_journey(pregnancy_id)
 and starts_at>now() and exists(select from public.pregnancies p where p.id=pregnancy_id and p.user_id=auth.uid() and p.status='active'));

-- Somente o servidor pode registrar a confirmação do telefone. Revogação pela titular.
create table public.mobile_preferences(
 user_id uuid not null,pregnancy_id uuid primary key, phone text not null check(phone ~ '^[+]55[1-9][0-9]9[0-9]{8}$'),
 channel text not null check(channel in('sms','whatsapp')), weekly boolean not null, appointments boolean not null,
 verified_at timestamptz not null default now(), version text not null default '2026-12-19',
 check(weekly or appointments), foreign key(pregnancy_id,user_id) references public.pregnancies(id,user_id) on delete cascade
);
create index mobile_owner on public.mobile_preferences(user_id);
create table public.mobile_deliveries(
 id uuid primary key default gen_random_uuid(), user_id uuid not null, pregnancy_id uuid not null,
 kind text not null check(kind in('week','appointment')), target date not null,
 channel text not null check(channel in('sms','whatsapp')), created_at timestamptz not null default now(),
 status text not null default 'claimed' check(status in('claimed','accepted','failed','cancelled')),
 unique(pregnancy_id,kind,target),foreign key(pregnancy_id,user_id) references public.pregnancies(id,user_id) on delete cascade
);
create index mobile_history on public.mobile_deliveries(user_id,created_at);
alter table public.mobile_preferences enable row level security;
alter table public.mobile_deliveries enable row level security;
revoke all on public.mobile_preferences, public.mobile_deliveries from anon, authenticated;
grant select,delete on public.mobile_preferences to authenticated;
grant select on public.mobile_deliveries to authenticated;
grant all on public.journey_reminders, public.mobile_preferences, public.mobile_deliveries to service_role;
create policy mobile_owner on public.mobile_preferences for select to authenticated using(user_id=auth.uid());
create policy mobile_stop on public.mobile_preferences for delete to authenticated using(user_id=auth.uid());
create policy mobile_history on public.mobile_deliveries for select to authenticated using(user_id=auth.uid());

-- Uma verificação por vez por conta e por telefone; não guardar códigos SMS.
create table public.mobile_challenges(
 user_id uuid primary key references auth.users on delete cascade,pregnancy_id uuid not null,
 phone text unique not null, channel text not null check(channel in('sms','whatsapp')),
 weekly boolean not null,appointments boolean not null,created_at timestamptz not null default now(),
 verification_sid text, attempts int not null default 0,check(weekly or appointments),
 foreign key(pregnancy_id,user_id) references public.pregnancies(id,user_id) on delete cascade
);
create index challenge_pregnancy on public.mobile_challenges(pregnancy_id);
alter table public.mobile_challenges enable row level security;
revoke all on public.mobile_challenges from anon,authenticated;
grant all on public.mobile_challenges to service_role;

create function public.mobile_attempt(p_user uuid,p_pregnancy uuid) returns setof public.mobile_challenges
 language sql security invoker set search_path='' as $$
 update public.mobile_challenges set attempts=attempts+1
 where user_id=p_user and pregnancy_id=p_pregnancy and created_at>now()-interval '10 minutes' and attempts<5 returning *;
$$;
-- A data e a semana são calculadas no banco, nunca fornecidas pelo cliente.
create view public.mobile_due with (security_invoker=true) as
 with clock as (select (now() at time zone 'America/Sao_Paulo')::date as today),
 eligible as (
 select m.*,d.today,((d.today-p.due_date+280)/7) as week,(d.today-p.due_date+280) as days
 from public.mobile_preferences m join public.pregnancies p on p.id=m.pregnancy_id cross join clock d
 where p.status='active' and (p.clinic_id is null or exists(select from public.clinic_memberships cm join public.clinics c on c.id=cm.clinic_id where cm.user_id=m.user_id and cm.clinic_id=p.clinic_id and cm.active and cm.role='patient' and c.status='active'))
 and (m.channel='sms' or (exists(select from public.feature_flags where key='whatsapp' and enabled) and not exists(select from public.clinic_feature_flags where key='whatsapp' and clinic_id=p.clinic_id and not enabled)))
 and not exists(select from public.subscriptions s where s.user_id=m.user_id and
 (s.status not in('active','trial','sponsored') or s.ends_at<=now() or (s.sponsor_id is not null and not exists(select from public.clinics where id=s.sponsor_id and status='active'))))
 )
 select e.*, 'week'::text as kind, e.today as target from eligible e where e.weekly and e.week between 1 and 40 and e.days%7=0
 union all
 select e.*, 'appointment', e.today+1 from eligible e where e.appointments and exists(select from public.journey_reminders r where r.pregnancy_id=e.pregnancy_id and (r.starts_at at time zone 'America/Sao_Paulo')::date=e.today+1);
revoke all on public.mobile_due from public,anon,authenticated;
grant select on public.mobile_due to service_role;
create function public.claim_mobile(p_channels text[]) returns setof public.mobile_deliveries language sql security invoker set search_path='' as $$
 insert into public.mobile_deliveries(pregnancy_id,user_id,channel,kind,target)
 select t.pregnancy_id,t.user_id,t.channel,t.kind,t.target from public.mobile_due t
 where t.channel=any(p_channels) and not exists(select from public.mobile_deliveries j where j.pregnancy_id=t.pregnancy_id and j.kind=t.kind and j.target=t.target)
 order by t.kind,t.pregnancy_id limit 25 on conflict do nothing returning *;
$$;
revoke all on function public.mobile_attempt(uuid,uuid),public.claim_mobile(text[]) from public,anon,authenticated;
grant execute on function public.mobile_attempt(uuid,uuid),public.claim_mobile(text[]) to service_role;

create function private.stop_mobile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status<>'active' then
  delete from public.mobile_preferences where pregnancy_id=new.id;
  delete from public.mobile_challenges where pregnancy_id=new.id;
 end if;
 return new;
end;$$;
revoke all on function private.stop_mobile() from public,anon,authenticated;
create trigger stop_mobile after update of status on public.pregnancies for each row execute function private.stop_mobile();
commit;
