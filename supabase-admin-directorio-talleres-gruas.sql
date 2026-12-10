-- Directorio de talleres y grúas cargado por el admin, sin usuario ni cobro.
-- Ejecutar una vez en Supabase → SQL Editor.
-- La ficha queda aprobada y con membresía lejana para que siga visible cuando termine la cortesía.

create or replace function public.admin_cargar_directorio_talleres(p_filas jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  fila jsonb;
  insertados int := 0;
  omitidos int := 0;
  duplicados text[] := '{}';
  v_nombre text;
  tel text;
  est text;
  v_especialidad text[];
begin
  if not public.is_admin() then
    raise exception 'No autorizado';
  end if;
  if jsonb_typeof(p_filas) is distinct from 'array' then
    raise exception 'El lote no es una lista';
  end if;
  if jsonb_array_length(p_filas) > 1000 then
    raise exception 'El lote supera 1000 filas';
  end if;

  for fila in select value from jsonb_array_elements(p_filas)
  loop
    v_nombre := nullif(btrim(fila->>'nombre'), '');
    tel := nullif(regexp_replace(coalesce(fila->>'telefono', ''), '\D', '', 'g'), '');
    est := nullif(btrim(fila->>'estado'), '');
    select coalesce(array_agg(valor), '{}')
      into v_especialidad
      from jsonb_array_elements_text(coalesce(fila->'especialidad', '[]'::jsonb)) as valor
      where btrim(valor) <> '';
    if v_nombre is null or tel is null or est is null or coalesce(array_length(v_especialidad, 1), 0) = 0 then
      omitidos := omitidos + 1;
      continue;
    end if;
    if exists (
      select 1
      from public.talleres t
      where lower(btrim(coalesce(t.nombre_comercial, t.nombre, ''))) = lower(v_nombre)
        and t.estado = est
        and regexp_replace(coalesce(t.telefono, ''), '\D', '', 'g') = tel
    ) then
      omitidos := omitidos + 1;
      if coalesce(array_length(duplicados, 1), 0) < 20 then
        duplicados := array_append(duplicados, v_nombre);
      end if;
      continue;
    end if;

    insert into public.talleres (
      nombre,
      nombre_comercial,
      especialidad,
      vertical,
      estado,
      ciudad,
      direccion,
      latitud,
      longitud,
      telefono,
      telefono_2,
      telefono_3,
      telefono_4,
      aprobacion_estado,
      bloqueado,
      membresia_hasta
    ) values (
      v_nombre,
      v_nombre,
      v_especialidad,
      coalesce(nullif(btrim(fila->>'vertical'), ''), 'auto'),
      est,
      nullif(btrim(fila->>'ciudad'), ''),
      nullif(btrim(fila->>'direccion'), ''),
      nullif(fila->>'latitud', '')::double precision,
      nullif(fila->>'longitud', '')::double precision,
      tel,
      nullif(regexp_replace(coalesce(fila->>'telefono_2', ''), '\D', '', 'g'), ''),
      nullif(regexp_replace(coalesce(fila->>'telefono_3', ''), '\D', '', 'g'), ''),
      nullif(regexp_replace(coalesce(fila->>'telefono_4', ''), '\D', '', 'g'), ''),
      'aprobado',
      false,
      date '2099-12-31'
    );
    insertados := insertados + 1;
  end loop;

  return jsonb_build_object('insertados', insertados, 'omitidos', omitidos, 'duplicados', to_jsonb(duplicados));
end;
$$;

create or replace function public.admin_cargar_directorio_gruas(p_filas jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  fila jsonb;
  insertados int := 0;
  omitidos int := 0;
  duplicados text[] := '{}';
  v_nombre text;
  tel text;
  est text;
  v_tipos text[];
begin
  if not public.is_admin() then
    raise exception 'No autorizado';
  end if;
  if jsonb_typeof(p_filas) is distinct from 'array' then
    raise exception 'El lote no es una lista';
  end if;
  if jsonb_array_length(p_filas) > 1000 then
    raise exception 'El lote supera 1000 filas';
  end if;

  for fila in select value from jsonb_array_elements(p_filas)
  loop
    v_nombre := nullif(btrim(fila->>'nombre'), '');
    tel := nullif(regexp_replace(coalesce(fila->>'telefono', ''), '\D', '', 'g'), '');
    est := nullif(btrim(fila->>'estado'), '');
    select coalesce(array_agg(valor), '{}')
      into v_tipos
      from jsonb_array_elements_text(coalesce(fila->'tipos', '[]'::jsonb)) as valor
      where btrim(valor) <> '';
    if v_nombre is null or tel is null or est is null or coalesce(array_length(v_tipos, 1), 0) = 0 then
      omitidos := omitidos + 1;
      continue;
    end if;
    if exists (
      select 1
      from public.gruas g
      where lower(btrim(coalesce(g.nombre_comercial, g.nombre, ''))) = lower(v_nombre)
        and g.estado = est
        and regexp_replace(coalesce(g.telefono, ''), '\D', '', 'g') = tel
    ) then
      omitidos := omitidos + 1;
      if coalesce(array_length(duplicados, 1), 0) < 20 then
        duplicados := array_append(duplicados, v_nombre);
      end if;
      continue;
    end if;

    insert into public.gruas (
      nombre,
      nombre_comercial,
      tipos,
      servicio_24h,
      auxilio_vial,
      estado,
      ciudad,
      direccion,
      latitud,
      longitud,
      telefono,
      telefono_2,
      telefono_3,
      telefono_4,
      aprobacion_estado,
      bloqueado,
      membresia_hasta
    ) values (
      v_nombre,
      v_nombre,
      v_tipos,
      coalesce((fila->>'servicio_24h')::boolean, false),
      coalesce((fila->>'auxilio_vial')::boolean, false),
      est,
      nullif(btrim(fila->>'ciudad'), ''),
      nullif(btrim(fila->>'direccion'), ''),
      nullif(fila->>'latitud', '')::double precision,
      nullif(fila->>'longitud', '')::double precision,
      tel,
      nullif(regexp_replace(coalesce(fila->>'telefono_2', ''), '\D', '', 'g'), ''),
      nullif(regexp_replace(coalesce(fila->>'telefono_3', ''), '\D', '', 'g'), ''),
      nullif(regexp_replace(coalesce(fila->>'telefono_4', ''), '\D', '', 'g'), ''),
      'aprobado',
      false,
      date '2099-12-31'
    );
    insertados := insertados + 1;
  end loop;

  return jsonb_build_object('insertados', insertados, 'omitidos', omitidos, 'duplicados', to_jsonb(duplicados));
end;
$$;

grant execute on function public.admin_cargar_directorio_talleres(jsonb) to authenticated;
grant execute on function public.admin_cargar_directorio_gruas(jsonb) to authenticated;
