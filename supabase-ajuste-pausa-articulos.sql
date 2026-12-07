-- Pausa automatica de articulos por fecha de stock.
-- Ejecutar UNA VEZ en Supabase -> SQL Editor.
-- Al ejecutarlo queda apagada: el cron diario no pausa nada.
-- Los articulos que ya estan pausados siguen pausados.
-- La pausa manual del vendedor o del admin no cambia.

create table if not exists public.ajuste_pausa_articulos (
  id int primary key check (id = 1),
  modo text not null check (modo in ('pausar', 'no_pausar'))
);

insert into public.ajuste_pausa_articulos (id, modo)
values (1, 'no_pausar')
on conflict (id) do nothing;

alter table public.ajuste_pausa_articulos enable row level security;

-- true = el cron puede pausar. Sin fila, se mantiene el modo de pausar.
create or replace function public.pausa_articulos_activa()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select a.modo = 'pausar' from public.ajuste_pausa_articulos a where a.id = 1),
    true
  );
$$;

grant execute on function public.pausa_articulos_activa() to anon, authenticated;

create or replace function public.admin_leer_ajuste_pausa_articulos()
returns json
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  fila public.ajuste_pausa_articulos%rowtype;
begin
  if not exists (
    select 1
    from auth.users me
    where me.id = auth.uid()
      and coalesce(me.raw_app_meta_data ->> 'role', '') = 'admin'
  ) then
    raise exception 'No autorizado';
  end if;

  select * into fila from public.ajuste_pausa_articulos where id = 1;
  if not found then
    raise exception 'Falta la fila de ajuste de pausa de articulos';
  end if;

  return json_build_object('modo', fila.modo);
end;
$$;

grant execute on function public.admin_leer_ajuste_pausa_articulos() to authenticated;

create or replace function public.admin_set_ajuste_pausa_articulos(p_modo text)
returns json
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not exists (
    select 1
    from auth.users me
    where me.id = auth.uid()
      and coalesce(me.raw_app_meta_data ->> 'role', '') = 'admin'
  ) then
    raise exception 'No autorizado';
  end if;

  if p_modo is null or p_modo not in ('pausar', 'no_pausar') then
    raise exception 'Modo invalido';
  end if;

  update public.ajuste_pausa_articulos
  set modo = p_modo
  where id = 1;

  return public.admin_leer_ajuste_pausa_articulos();
end;
$$;

grant execute on function public.admin_set_ajuste_pausa_articulos(text) to authenticated;

-- El cron sigue llamando a esta funcion. Con el modo apagado no toca filas.
create or replace function public.pausar_productos_stock_vencido()
returns integer
language plpgsql
security definer
set search_path = public
as $pausar$
declare
  v_actualizados integer;
begin
  if not public.pausa_articulos_activa() then
    return 0;
  end if;

  update public.productos p
  set
    activo = false,
    pausado_por_stock_vencido = true
  where
    coalesce(p.activo, true) = true
    and coalesce(p.stock_confirmado_at, p.created_at, now()) <= (now() - interval '60 days');

  get diagnostics v_actualizados = row_count;
  return v_actualizados;
end;
$pausar$;

comment on function public.pausar_productos_stock_vencido() is
  'Pausa productos activos sin confirmacion de stock en 60 dias o mas, si el ajuste admin esta en modo pausar.';

revoke all on function public.pausar_productos_stock_vencido() from public;
revoke all on function public.pausar_productos_stock_vencido() from authenticated;
revoke all on function public.pausar_productos_stock_vencido() from anon;

notify pgrst, 'reload schema';