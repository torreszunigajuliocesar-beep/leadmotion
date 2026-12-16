-- LeadMotion: base de prospectos (PostgreSQL 13 o superior; funciona en Supabase y Neon)
create table if not exists prospectos (
  id             uuid primary key,
  nombre         text not null,
  empresa        text not null,          -- profesión o empresa, tal como se pide en el formulario
  whatsapp       text not null,
  correo         text,
  red_social     text,
  servicio       text not null,
  cantidad       text not null,
  duracion       text,
  paquete        text,
  descripcion    text not null,
  presupuesto    text,
  fecha          timestamptz not null default now(),
  fuente         text not null default 'directo',
  utm            jsonb not null default '{}',
  referencia     text,
  pagina         text,
  consentimiento boolean not null,
  estado         text not null default 'Nuevo' check (estado in
    ('Nuevo','Contactado','Cotización enviada','En negociación','Cliente confirmado','Proyecto en edición','Proyecto entregado','No interesado')),
  notas          text,
  reintentos     integer not null default 0,
  telegram_en    timestamptz,            -- nulo = el aviso no salió; permite recuperarlo
  actualizado    timestamptz not null default now()
);
create index if not exists prospectos_estado_fecha on prospectos (estado, fecha desc);

create table if not exists prospectos_historial (
  id          bigint generated always as identity primary key,
  prospecto   uuid not null references prospectos(id) on delete cascade,
  anterior    text,
  nuevo       text not null,
  fecha       timestamptz not null default now()
);

create or replace function prospectos_cambio() returns trigger language plpgsql as $$
begin
  new.actualizado := now();
  if new.estado is distinct from old.estado then
    insert into prospectos_historial (prospecto, anterior, nuevo) values (new.id, old.estado, new.estado);
  end if;
  return new;
end $$;
drop trigger if exists prospectos_cambio on prospectos;
create trigger prospectos_cambio before update on prospectos for each row execute function prospectos_cambio();

-- En Supabase la tabla queda cerrada a la API pública: solo entra n8n con su propia conexión
alter table prospectos enable row level security;
alter table prospectos_historial enable row level security;

-- Avisos de Telegram que no salieron:
--   select id, nombre, whatsapp, fecha from prospectos where telegram_en is null order by fecha;
