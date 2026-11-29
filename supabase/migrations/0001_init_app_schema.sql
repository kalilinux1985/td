-- Taboo Toybox: core schema, row-level security and storage buckets.
-- Every table in the exposed public schema has RLS enabled.
-- Helper functions that bypass RLS live in the private schema, which the Data API does not expose.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles (one row per auth user)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,30}$'),
  full_name text not null default '' check (char_length(full_name) <= 120),
  title text not null default '' check (char_length(title) <= 120),
  bio text not null default '' check (char_length(bio) <= 300),
  location text not null default '' check (char_length(location) <= 120),
  phone text not null default '' check (char_length(phone) <= 40),
  birthday date,
  avatar_path text,
  cover_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_username_lower_idx on public.profiles (lower(username));

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- user_settings (preferences as JSON, one row per user)
-- ---------------------------------------------------------------------------
create table public.user_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object'),
  updated_at timestamptz not null default now()
);

create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- New auth user -> profile + settings row.
-- Runs as the table owner, so it is not exposed to any API role.
-- username and full_name are display values only and are never used for authorization.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uname text := coalesce(
    new.raw_user_meta_data ->> 'username',
    'user_' || substr(replace(new.id::text, '-', ''), 1, 8)
  );
begin
  insert into public.profiles (id, username, full_name)
  values (new.id, uname, coalesce(new.raw_user_meta_data ->> 'full_name', ''));

  insert into public.user_settings (user_id) values (new.id);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- posts
-- ---------------------------------------------------------------------------
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  title text check (char_length(title) <= 200),
  body text not null check (char_length(body) between 1 and 5000),
  image_path text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index posts_created_at_idx on public.posts (created_at desc);
create index posts_author_id_idx on public.posts (author_id);

create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- comments (parent_id makes one level of replies; the policy keeps replies on the same post)
-- ---------------------------------------------------------------------------
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  parent_id uuid references public.comments (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index comments_post_id_idx on public.comments (post_id, created_at);
create index comments_parent_id_idx on public.comments (parent_id);
create index comments_author_id_idx on public.comments (author_id);

-- ---------------------------------------------------------------------------
-- likes
-- ---------------------------------------------------------------------------
create table public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table public.comment_likes (
  comment_id uuid not null references public.comments (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create index post_likes_user_id_idx on public.post_likes (user_id);
create index comment_likes_user_id_idx on public.comment_likes (user_id);

-- ---------------------------------------------------------------------------
-- messaging
-- ---------------------------------------------------------------------------
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles (id) on delete cascade,
  title text check (char_length(title) <= 100),
  created_at timestamptz not null default now()
);

create index conversations_created_by_idx on public.conversations (created_by);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz,
  muted boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create index conversation_members_user_id_idx on public.conversation_members (user_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index messages_conversation_created_idx on public.messages (conversation_id, created_at);
create index messages_sender_id_idx on public.messages (sender_id);

-- ---------------------------------------------------------------------------
-- Membership helper. Security definer reads conversation_members without RLS,
-- which avoids recursion between the conversation and member policies.
-- Lives in the private schema and is granted only to authenticated.
-- ---------------------------------------------------------------------------
create or replace function private.is_conversation_member(conv_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.conversation_members m
    where m.conversation_id = conv_id
      and m.user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_conversation_member(uuid) from public, anon;
grant execute on function private.is_conversation_member(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_likes enable row level security;
alter table public.comment_likes enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;

-- profiles: any signed-in user can read; users update only their own row.
create policy "profiles: signed-in users can read"
  on public.profiles for select to authenticated
  using (true);

create policy "profiles: owner can update"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- user_settings: owner only.
create policy "user_settings: owner can read"
  on public.user_settings for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "user_settings: owner can insert"
  on public.user_settings for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "user_settings: owner can update"
  on public.user_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- posts
create policy "posts: signed-in users can read"
  on public.posts for select to authenticated
  using (true);

create policy "posts: author can create"
  on public.posts for insert to authenticated
  with check ((select auth.uid()) = author_id);

create policy "posts: author can update"
  on public.posts for update to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);

create policy "posts: author can delete"
  on public.posts for delete to authenticated
  using ((select auth.uid()) = author_id);

-- comments: replies must belong to the same post as their parent
create policy "comments: signed-in users can read"
  on public.comments for select to authenticated
  using (true);

create policy "comments: author can create"
  on public.comments for insert to authenticated
  with check (
    (select auth.uid()) = author_id
    and (
      parent_id is null
      or exists (
        select 1 from public.comments p
        where p.id = parent_id and p.post_id = comments.post_id
      )
    )
  );

create policy "comments: author can delete"
  on public.comments for delete to authenticated
  using ((select auth.uid()) = author_id);

-- likes: users like and unlike only as themselves
create policy "post_likes: signed-in users can read"
  on public.post_likes for select to authenticated
  using (true);

create policy "post_likes: user can like"
  on public.post_likes for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "post_likes: user can unlike"
  on public.post_likes for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "comment_likes: signed-in users can read"
  on public.comment_likes for select to authenticated
  using (true);

create policy "comment_likes: user can like"
  on public.comment_likes for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "comment_likes: user can unlike"
  on public.comment_likes for delete to authenticated
  using ((select auth.uid()) = user_id);

-- conversations: visible to the creator and to members
create policy "conversations: creator or member can read"
  on public.conversations for select to authenticated
  using (
    (select auth.uid()) = created_by
    or private.is_conversation_member(id)
  );

create policy "conversations: user can create as themselves"
  on public.conversations for insert to authenticated
  with check ((select auth.uid()) = created_by);

create policy "conversations: creator can delete"
  on public.conversations for delete to authenticated
  using ((select auth.uid()) = created_by);

-- conversation_members: members see the roster; only the creator adds people;
-- anyone can update or leave their own membership.
create policy "conversation_members: members can read roster"
  on public.conversation_members for select to authenticated
  using (
    (select auth.uid()) = user_id
    or private.is_conversation_member(conversation_id)
  );

create policy "conversation_members: creator can add members"
  on public.conversation_members for insert to authenticated
  with check (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and c.created_by = (select auth.uid())
    )
  );

create policy "conversation_members: user can update own membership"
  on public.conversation_members for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "conversation_members: user can leave"
  on public.conversation_members for delete to authenticated
  using ((select auth.uid()) = user_id);

-- messages: only members can read or send; senders can delete their own
create policy "messages: members can read"
  on public.messages for select to authenticated
  using (private.is_conversation_member(conversation_id));

create policy "messages: members can send as themselves"
  on public.messages for insert to authenticated
  with check (
    (select auth.uid()) = sender_id
    and private.is_conversation_member(conversation_id)
  );

create policy "messages: sender can delete own"
  on public.messages for delete to authenticated
  using ((select auth.uid()) = sender_id);

-- ---------------------------------------------------------------------------
-- Storage buckets
--   avatars, covers, post-images: public URLs; listing and uploads need sign-in.
--   photos: private album images, read through signed URLs.
-- Object paths are always "<user id>/<file name>", and writes are limited to that folder.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
  ('covers', 'covers', true, 5242880, array['image/png', 'image/jpeg', 'image/webp']),
  ('post-images', 'post-images', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
  ('photos', 'photos', false, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

create policy "storage: signed-in users can read public app images"
  on storage.objects for select to authenticated
  using (bucket_id in ('avatars', 'covers', 'post-images'));

create policy "storage: owners can read their photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "storage: owners can upload to their folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('avatars', 'covers', 'post-images', 'photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "storage: owners can replace files in their folder"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('avatars', 'covers', 'post-images', 'photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('avatars', 'covers', 'post-images', 'photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "storage: owners can delete files in their folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('avatars', 'covers', 'post-images', 'photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
