-- 073_modals_health_and_rules
-- Unit A2-6 ("בריאות") practises modals-can-must-should, but its set said
-- "You must wear a seatbelt" three times (two fill-ins and a word order),
-- "You look tired... should" twice and "swim" twice, and only one sentence
-- was about health. The repeats become doctor and clinic sentences, and
-- every fill-in gets a rule ("למה: ...").
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- kept, with a rule
  ('98980863-ea7e-4a84-9a29-3d4a5977e75f', '{"rule":"must: חובה. You must wear a seatbelt"}'),
  ('48c5de91-6bdf-45a4-bd12-3aa981be7787', '{"rule":"should: עצה, מה כדאי לעשות"}'),
  ('13e1c0c5-b70b-4d14-8c05-b58fa7051475', '{"rule":"can: יכולת. she can swim"}'),
  ('18e7f7f3-2bc8-4924-aa39-1e0292f54ff6', '{"rule":"mustn''t: אסור. You mustn''t smoke here"}'),
  -- repeats, now health
  ('1a6f1a78-22bd-4f01-9115-caf5eb10420a',
   '{"sentence":"___ I see the doctor today?","correctAnswer":"Can","hint":"בקשה, צורת שאלה","rule":"Can בתחילת שאלה: בקשה או יכולת. Can I see the doctor?"}'),
  ('b04787ca-969d-44b9-bfd5-edbef607fea7',
   '{"sentence":"Patients ___ turn off their phones in the waiting room.","correctAnswer":"must","hint":"חובה לפי הכללים","rule":"must: חובה או כלל שצריך לקיים"}'),
  ('8b679040-7120-4b18-912d-9eda7de95981',
   '{"sentence":"You have a fever. You ___ stay in bed.","correctAnswer":"should","hint":"עצה","rule":"should: עצה, מה כדאי לעשות"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- The word order that repeated the seatbelt fill-in: now the doctor's orders.
update public.exercises
set content = '{"tokens":["You","must","take","this","medicine","twice","a","day"],"correctOrder":[0,1,2,3,4,5,6,7]}'::jsonb
where id = '8bf9162b-6aa6-4f37-b219-435d04e18717' and type = 'reorder';

-- Check: 7 fill-ins, all with a rule; the medicine sentence.
select e.type, e.content->>'sentence' as sentence, e.content->>'correctAnswer' as answer,
       e.content->>'rule' as rule, e.content->'tokens' as tokens
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug = 'modals-can-must-should'
order by e.type, e.sort_order;
