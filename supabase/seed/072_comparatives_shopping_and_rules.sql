-- 072_comparatives_shopping_and_rules
-- Unit A2-5 ("קניות") practises comparatives-superlatives. Its fill-ins
-- repeated each other ("faster" three times, one of them the same sentence
-- as a word order; "the ___ student in the class" twice), two hints gave the
-- answer away ("שם תואר קצר + er", "מכפילים את t"), two sentences did not
-- name their adjective, and none had a rule. The repeats become shopping
-- sentences (cheaper, bigger, the most expensive, the best prices), every
-- sentence names its adjective or needs none, the hints point at the
-- situation, and every fill-in gets a rule ("למה: ...").
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  ('ad854888-70af-4706-b262-f2c18f2be90d',
   '{"sentence":"These shoes are ___ than those. (cheap)","correctAnswer":"cheaper","hint":"השוואה בין שני דברים","rule":"שם תואר קצר בהשוואה: cheap → cheaper than"}'),
  ('5920a3e7-0452-4a6c-9ac1-7c6203ecd277',
   '{"hint":"הכי, מתוך כל הכיתה","rule":"שם תואר קצר, הכי: the smartest"}'),
  ('3ae37040-8590-4bd1-9509-f829c322965f',
   '{"sentence":"This is the ___ expensive shop in the mall.","correctAnswer":"most","hint":"הכי, שם תואר ארוך","rule":"שם תואר ארוך, הכי: the most expensive"}'),
  ('64c15cbd-5e28-4b37-af70-eec7cc26d296',
   '{"sentence":"My new bag is ___ than my old one. (big)","correctAnswer":"bigger","hint":"השוואה בין שני דברים","rule":"big → bigger: מכפילים את האות האחרונה אחרי תנועה קצרה"}'),
  ('e38406dd-2945-4f79-a021-0f58dbf26670',
   '{"sentence":"Today is the ___ day of the year. (hot)","correctAnswer":"hottest","hint":"הכי, מתוך כל הימים","rule":"hot → the hottest: מכפילים את t"}'),
  ('f6fc17a6-e1c9-4abe-81ac-19b447dea0c7',
   '{"rule":"שם תואר ארוך בהשוואה: more expensive than"}'),
  ('cb971ba6-2bb8-4793-87ed-054adcdb1e5c',
   '{"sentence":"This shop has the ___ prices in town. (good)","correctAnswer":"best","hint":"הכי, צורה לא רגילה","rule":"good → better → the best"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Check: 7 fill-ins, all with a rule.
select e.content->>'sentence' as sentence, e.content->>'correctAnswer' as answer,
       e.content->>'hint' as hint, e.content->>'rule' as rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug = 'comparatives-superlatives' and e.type = 'fill_blank'
order by e.sort_order;
