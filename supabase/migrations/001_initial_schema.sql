create extension if not exists vector;

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz default now()
);

create table repositories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  github_url text not null,
  owner text not null,
  repo text not null,
  branch text default 'main',
  name text not null,
  description text,
  default_branch text,
  status text check (status in ('pending','indexing','ready','failed')) default 'pending',
  error_message text,
  total_files integer default 0,
  indexed_files integer default 0,
  total_chunks integer default 0,
  last_indexed_at timestamptz,
  created_at timestamptz default now()
);

create table code_files (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid not null references repositories(id) on delete cascade,
  path text not null,
  language text,
  size_bytes integer,
  sha text,
  content_hash text,
  line_count integer,
  created_at timestamptz default now(),
  unique(repository_id, path)
);

create table code_chunks (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid not null references repositories(id) on delete cascade,
  file_id uuid not null references code_files(id) on delete cascade,
  path text not null,
  language text,
  start_line integer,
  end_line integer,
  content text not null,
  token_count integer,
  embedding vector(1536),
  created_at timestamptz default now()
);

create table chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  repository_id uuid not null references repositories(id) on delete cascade,
  title text default 'New chat',
  created_at timestamptz default now()
);

create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references chat_sessions(id) on delete cascade,
  role text check (role in ('user','assistant','system')),
  content text not null,
  citations jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create index repositories_user_id_idx on repositories(user_id);
create index code_files_repository_id_idx on code_files(repository_id);
create index code_chunks_repository_id_idx on code_chunks(repository_id);
create index chat_sessions_user_id_idx on chat_sessions(user_id);
create index chat_sessions_repository_id_idx on chat_sessions(repository_id);
create index chat_messages_session_id_idx on chat_messages(session_id);
create index code_chunks_embedding_hnsw_idx on code_chunks using hnsw (embedding vector_cosine_ops);

create or replace function match_code_chunks(query_embedding vector(1536), repo_id uuid, match_count int, similarity_threshold float)
returns table (chunk_id uuid, path text, language text, start_line int, end_line int, content text, similarity float)
language sql stable security invoker as $$
  select id, code_chunks.path, code_chunks.language, code_chunks.start_line, code_chunks.end_line, code_chunks.content,
    1 - (embedding <=> query_embedding) as similarity
  from code_chunks
  where repository_id = repo_id and 1 - (embedding <=> query_embedding) > similarity_threshold
  order by embedding <=> query_embedding
  limit match_count;
$$;

alter table profiles enable row level security;
alter table repositories enable row level security;
alter table code_files enable row level security;
alter table code_chunks enable row level security;
alter table chat_sessions enable row level security;
alter table chat_messages enable row level security;

create policy "own profile" on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "own repositories" on repositories for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own files" on code_files for all using (exists (select 1 from repositories r where r.id = repository_id and r.user_id = auth.uid())) with check (exists (select 1 from repositories r where r.id = repository_id and r.user_id = auth.uid()));
create policy "own chunks" on code_chunks for all using (exists (select 1 from repositories r where r.id = repository_id and r.user_id = auth.uid())) with check (exists (select 1 from repositories r where r.id = repository_id and r.user_id = auth.uid()));
create policy "own sessions" on chat_sessions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own messages" on chat_messages for all using (exists (select 1 from chat_sessions s where s.id = session_id and s.user_id = auth.uid())) with check (exists (select 1 from chat_sessions s where s.id = session_id and s.user_id = auth.uid()));

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data ->> 'full_name'); return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
