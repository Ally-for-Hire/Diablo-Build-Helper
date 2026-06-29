create table if not exists data_sources (
  source_tier text primary key check (source_tier in ('announced', 'legacy', 'community')),
  label text not null,
  detail text not null,
  url text
);

create table if not exists classes (
  id text primary key,
  name text not null,
  accent text not null,
  resource text not null,
  fantasy text not null,
  data_note text not null,
  sort_order integer not null
);

create table if not exists skill_groups (
  id integer generated always as identity primary key,
  class_id text not null references classes(id) on delete cascade,
  name text not null,
  sort_order integer not null,
  unique (class_id, name)
);

create table if not exists skills (
  id text primary key,
  class_id text not null references classes(id) on delete cascade,
  group_id integer not null references skill_groups(id) on delete cascade,
  name text not null,
  source_tier text not null references data_sources(source_tier),
  sort_order integer not null
);

create table if not exists tags (
  id text primary key,
  label text not null
);

create table if not exists skill_tags (
  skill_id text not null references skills(id) on delete cascade,
  tag_id text not null references tags(id) on delete restrict,
  sort_order integer not null,
  primary key (skill_id, tag_id)
);

create table if not exists intents (
  id text primary key,
  label text not null,
  sort_order integer not null
);

create table if not exists intent_tags (
  intent_id text not null references intents(id) on delete cascade,
  tag_id text not null references tags(id) on delete restrict,
  sort_order integer not null,
  primary key (intent_id, tag_id)
);

create table if not exists unique_items (
  id text primary key,
  name text not null,
  class_id text not null,
  slot text not null,
  why text not null,
  unique_effect text,
  source_tier text not null references data_sources(source_tier),
  sort_order integer not null,
  check (class_id = 'all' or length(class_id) > 0)
);

create table if not exists unique_item_tags (
  item_id text not null references unique_items(id) on delete cascade,
  tag_id text not null references tags(id) on delete restrict,
  sort_order integer not null,
  primary key (item_id, tag_id)
);

create table if not exists unique_item_supported_skills (
  item_id text not null references unique_items(id) on delete cascade,
  skill_id text not null references skills(id) on delete restrict,
  sort_order integer not null,
  primary key (item_id, skill_id)
);

create table if not exists unique_item_affixes (
  id integer generated always as identity primary key,
  item_id text not null references unique_items(id) on delete cascade,
  affix text not null,
  sort_order integer not null,
  unique (item_id, sort_order)
);

create index if not exists idx_skill_groups_class_id on skill_groups(class_id);
create index if not exists idx_skills_class_id on skills(class_id);
create index if not exists idx_unique_items_class_id on unique_items(class_id);
create index if not exists idx_skill_tags_tag_id on skill_tags(tag_id);
create index if not exists idx_unique_item_tags_tag_id on unique_item_tags(tag_id);
