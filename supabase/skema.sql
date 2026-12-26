create table periode (
  id bigint generated always as identity primary key,
  kamar text not null,
  fase text not null check (fase in ('diam', 'aktif')),
  mulai timestamptz not null,
  selesai timestamptz not null,
  check (selesai > mulai)
);

create table bacaan (
  waktu timestamptz primary key,
  lampu boolean not null,
  cahaya smallint not null,
  detik_kosong integer not null check (detik_kosong >= 0),
  sudut smallint not null check (sudut between 0 and 100),
  diterima timestamptz not null default now()
);

create table jam_tidur (
  malam date not null,
  kamar text not null,
  pukul timestamptz not null,
  primary key (malam, kamar)
);

alter table periode enable row level security;
alter table bacaan enable row level security;
alter table jam_tidur enable row level security;
