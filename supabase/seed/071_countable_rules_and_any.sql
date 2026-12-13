-- 071_countable_rules_and_any
-- Unit A2-4 ("במטבח") practises countable-uncountable. Two fill-ins were the
-- same question ("How ___ money do you have?" / "... need?"), and none had a
-- rule, so the explanation after a mistake only repeated the hint. The
-- repeat becomes a kitchen question with "any" (no fill-in asked for it),
-- and every fill-in gets a rule ("למה: ...").
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  ('c6985b43-2a04-4d9c-aeea-594757624ffa',
   '{"rule":"much לפני דבר שלא נספר: much money, much time"}'),
  ('73c56459-48b1-4ea6-b745-c62fb8ffaa13',
   '{"rule":"many לפני דבר שנספר, ברבים: many friends"}'),
  ('34286587-054c-4018-9153-40286f93eeff',
   '{"rule":"some בהצעה או בבקשה, גם כשזו שאלה: Would you like some coffee?"}'),
  ('e9d556a1-3898-4c82-a114-68a31642200b',
   '{"rule":"many לפני דבר שנספר, ברבים: How many eggs?"}'),
  ('a81bd6c2-9eec-4530-ae56-2a5679cc7988',
   '{"rule":"much בשלילה עם דבר שלא נספר: There isn''t much milk"}'),
  ('862114d9-4dd1-4432-aec5-13e761feeba3',
   '{"rule":"a few לפני דבר שנספר: a few friends (כמה)"}'),
  -- the repeat, now "any"
  ('afd3c38d-4f7f-409f-a488-b3f7a330e055',
   '{"sentence":"Is there ___ rice in the cupboard?","correctAnswer":"any","hint":"שאלה של כן או לא","rule":"any בשאלה ובשלילה: Is there any rice? There isn''t any rice"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Check: 7 fill-ins, all with a rule.
select e.content->>'sentence' as sentence, e.content->>'correctAnswer' as answer, e.content->>'rule' as rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug = 'countable-uncountable' and e.type = 'fill_blank'
order by e.sort_order;
