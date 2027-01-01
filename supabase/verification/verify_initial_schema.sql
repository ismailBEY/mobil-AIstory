-- Run after 20270101190000_initial_schema.sql in the Supabase SQL Editor.
select count(*) as expected_application_tables
from information_schema.tables
where table_schema = 'public'
  and table_type = 'BASE TABLE'
  and table_name::text = any (array[
      'schema_migrations', 'users', 'stories', 'user_vocabulary', 'messages',
      'core_vocabulary', 'roles', 'permissions', 'user_roles', 'role_permissions',
      'user_settings', 'story_translations', 'comprehension_questions', 'question_options',
      'quiz_attempts', 'quiz_answers', 'reading_progress', 'bookmarks', 'story_shares',
      'story_comments', 'notifications', 'xp_transactions'
  ]);

select code from public.roles order by code;

select r.code as role, count(rp.permission_id)::integer as permission_count
from public.roles r
left join public.role_permissions rp on rp.role_id = r.id
group by r.code
order by r.code;

select c.relname as table_name, c.relrowsecurity as row_level_security_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname::text = any (array[
      'schema_migrations', 'users', 'stories', 'user_vocabulary', 'messages',
      'core_vocabulary', 'roles', 'permissions', 'user_roles', 'role_permissions',
      'user_settings', 'story_translations', 'comprehension_questions', 'question_options',
      'quiz_attempts', 'quiz_answers', 'reading_progress', 'bookmarks', 'story_shares',
      'story_comments', 'notifications', 'xp_transactions'
  ])
order by c.relname;
