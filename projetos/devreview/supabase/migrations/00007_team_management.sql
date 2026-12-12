-- Gestao de times: renomear (RLS) e criar/gerenciar membros (funcoes security definer).
alter table public.teams
  add constraint teams_name_not_blank check (length(trim(name)) > 0);

grant update (name) on public.teams to authenticated;

create policy "membros renomeiam o time" on public.teams
  for update to authenticated
  using (exists (
    select 1 from public.team_members m
    where m.team_id = teams.id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.team_members m
    where m.team_id = teams.id and m.user_id = (select auth.uid())
  ));

-- Cria o time e vincula quem criou na mesma transacao.
create function public.create_team(p_name text)
returns public.teams
language plpgsql security definer set search_path = ''
as $$
declare
  new_team public.teams;
begin
  if auth.uid() is null then
    raise exception 'Faça login para criar um time.';
  end if;
  insert into public.teams (name) values (trim(p_name)) returning * into new_team;
  insert into public.team_members (user_id, team_id) values (auth.uid(), new_team.id);
  return new_team;
end;
$$;

create function public.list_team_members(p_team_id uuid)
returns table (user_id uuid, email text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.team_members m
    where m.team_id = p_team_id and m.user_id = auth.uid()
  ) then
    raise exception 'Você não é membro deste time.';
  end if;
  return query
    select m.user_id, u.email::text
    from public.team_members m
    join auth.users u on u.id = m.user_id
    where m.team_id = p_team_id
    order by u.email;
end;
$$;

create function public.add_team_member(p_team_id uuid, p_email text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  target uuid;
begin
  if not exists (
    select 1 from public.team_members m
    where m.team_id = p_team_id and m.user_id = auth.uid()
  ) then
    raise exception 'Você não é membro deste time.';
  end if;
  select u.id into target from auth.users u where lower(u.email) = lower(trim(p_email));
  if target is null then
    raise exception 'Nenhum usuário com esse email. Crie o usuário no painel do Supabase primeiro.';
  end if;
  insert into public.team_members (user_id, team_id) values (target, p_team_id)
  on conflict do nothing;
end;
$$;

create function public.remove_team_member(p_team_id uuid, p_user_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  -- trava o time para duas remocoes simultaneas nao o deixarem vazio
  perform 1 from public.teams t where t.id = p_team_id for update;
  if not exists (
    select 1 from public.team_members m
    where m.team_id = p_team_id and m.user_id = auth.uid()
  ) then
    raise exception 'Você não é membro deste time.';
  end if;
  if (select count(*) from public.team_members m where m.team_id = p_team_id) <= 1 then
    raise exception 'O time precisa ter pelo menos um membro.';
  end if;
  delete from public.team_members m
  where m.team_id = p_team_id and m.user_id = p_user_id;
end;
$$;

revoke execute on function
  public.create_team(text),
  public.list_team_members(uuid),
  public.add_team_member(uuid, text),
  public.remove_team_member(uuid, uuid)
from public, anon;

grant execute on function
  public.create_team(text),
  public.list_team_members(uuid),
  public.add_team_member(uuid, text),
  public.remove_team_member(uuid, uuid)
to authenticated;
