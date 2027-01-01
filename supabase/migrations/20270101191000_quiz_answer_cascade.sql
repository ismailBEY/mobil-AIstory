begin;

alter table public.quiz_answers
    drop constraint if exists quiz_answers_question_id_fkey;
alter table public.quiz_answers
    add constraint quiz_answers_question_id_fkey
    foreign key (question_id)
    references public.comprehension_questions(id)
    on delete cascade;

alter table public.quiz_answers
    drop constraint if exists quiz_answers_option_id_fkey;
alter table public.quiz_answers
    add constraint quiz_answers_option_id_fkey
    foreign key (option_id)
    references public.question_options(id)
    on delete set null;

insert into public.schema_migrations (version, name)
values (2, 'cascade_quiz_answers_on_story_delete')
on conflict (version) do nothing;

commit;
