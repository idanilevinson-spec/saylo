-- 068_fill_in_hints_that_gave_the_answer
-- Seven fill-ins whose hint, shown before the answer, said the answer
-- ("is + פועל+ing", "decide + to"). The hint now points at the situation;
-- the rule moves to the new "rule" field, which the explanation after a
-- mistake shows ("למה: decide + to"). Two present-continuous sentences also
-- name their verb, as the other fill-ins with a verb to supply do.
-- Updates in place (learners' answers stay); safe to re-run.

with fix(slug, answer, patch) as (values
  ('present-continuous', 'is reading',
   '{"sentence":"She ___ a book right now. (read)","hint":"פעולה שקורה עכשיו, עם she","rule":"הווה מתמשך: is + פועל+ing"}'),
  ('present-continuous', 'are watching',
   '{"sentence":"They ___ TV at the moment. (watch)","hint":"פעולה שקורה עכשיו, עם they","rule":"הווה מתמשך: are + פועל+ing"}'),
  ('past-simple', 'didn''t finish',
   '{"hint":"שלילה בעבר","rule":"שלילה בעבר פשוט: did not + צורת יסוד"}'),
  ('verb-gerund-or-infinitive', 'to buy',
   '{"hint":"איזו צורה באה אחרי decide?","rule":"decide + to"}'),
  ('verb-gerund-or-infinitive', 'to become',
   '{"hint":"איזו צורה באה אחרי hope?","rule":"hope + to"}'),
  ('gerunds-infinitives-meaning', 'to bring',
   '{"hint":"תזכורת למשהו שעוד צריך לעשות","rule":"remember + to: תזכורת לעתיד"}'),
  ('gerunds-infinitives-meaning', 'to ask',
   '{"hint":"הוא עצר כדי לעשות משהו","rule":"stop + to: מטרה"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix join public.grammar_topics gt on gt.slug = fix.slug
where e.grammar_topic_id = gt.id
  and e.type = 'fill_blank'
  and e.content->>'correctAnswer' = fix.answer;

-- Check: 7 rows with a rule.
select count(*) as with_rule from public.exercises where type = 'fill_blank' and content ? 'rule';
