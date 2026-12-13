-- 069_prepositions_place_and_rules
-- Unit A2-3 ("describe where things are") practises prepositions-time-place,
-- but 9 of its 10 questions were about time, and three repeated another:
-- "___ Monday" twice, "born ___ + year" twice, and "The meeting is at 9
-- o'clock" both as a fill-in and as a word order. The repeats become place
-- sentences from home and neighbours (5 place, 5 time), and every fill-in
-- gets a rule, which the explanation after a mistake shows ("למה: ...")
-- instead of repeating the hint.
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- kept, with a rule
  ('daba4d29-7d42-4a2a-b86b-d9df8689f255',
   '{"rule":"on לפני יום בשבוע: on Monday"}'),
  ('5e7f7e88-74a1-4516-9246-c6b73f2a1896',
   '{"rule":"in לפני שנה: in 1998"}'),
  ('42d0c4d0-d972-4f7b-a266-17bc789480bd',
   '{"rule":"at לפני שעה מדויקת: at 8 o''clock"}'),
  ('a1889952-ce91-4b36-8db7-d45064e23d08',
   '{"rule":"on למשטח: on the chair, on the table"}'),
  -- repeats, now place
  ('903a7bf4-0b1d-49fe-9427-dd6fcfb445e6',
   '{"sentence":"Mum is ___ the kitchen.","correctAnswer":"in","hint":"בתוך חדר","rule":"in לחדר או למרחב סגור: in the kitchen, in the box"}'),
  ('68d6c549-39c2-434a-aaa0-4d9ba5d153bb',
   '{"sentence":"Our new neighbour is ___ the door.","correctAnswer":"at","hint":"נקודה מסוימת","rule":"at לנקודה מסוימת: at the door, at the bus stop"}'),
  ('a6e712ad-0c76-4d6e-a041-e8c83c411603',
   '{"sentence":"We live ___ the second floor.","correctAnswer":"on","hint":"קומה בבניין","rule":"on לקומה: on the second floor"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- The word order that repeated the fill-in: now a place sentence.
update public.exercises
set content = '{"tokens":["The","lamp","is","on","the","table"],"correctOrder":[0,1,2,3,4,5]}'::jsonb
where id = '34e05e77-a68b-47cf-873c-7601ca8cf2e2' and type = 'reorder';

-- Check: 7 fill-ins, all with a rule; the lamp sentence.
select e.type, e.content->>'sentence' as sentence, e.content->>'correctAnswer' as answer,
       e.content->>'rule' as rule, e.content->'tokens' as tokens
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug = 'prepositions-time-place'
order by e.type, e.sort_order;
