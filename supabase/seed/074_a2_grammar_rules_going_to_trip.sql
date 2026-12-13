-- 074_a2_grammar_rules_going_to_trip
-- The rest of the A2 course's grammar steps, after 069 and 071-073:
-- - future-going-to (unit A2-7, "תוכניות לטיול") said "rain" twice, "visit"
--   twice (one the same sentence as a word order) and "Are you going to"
--   twice, with almost nothing about a trip. The repeats become trip
--   sentences.
-- - adverbs-of-frequency, have-to, possessive-s and future-going-to had no
--   rules, so the explanation after a mistake only repeated the hint. Every
--   fill-in gets one ("למה: ...").
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- future-going-to
  ('f88b54a3-cc8c-4487-9ffd-ad2d1b13263c', '{"rule":"going to לחיזוי לפי מה שרואים עכשיו: it is going to rain"}'),
  ('41ef2e12-e9a6-49b7-861b-c2e508f767e8', '{"rule":"שאלה: be לפני הנושא. Are you going to...?"}'),
  ('1df09601-3390-4f70-ab96-e7ce830ade23', '{"rule":"תוכנית: I''m going to + פועל"}'),
  ('7b6e0e19-a7d5-4bc5-897b-0443bf9591c8', '{"rule":"are going to עם we, you, they"}'),
  ('033e5d55-cbeb-449c-8462-c4f105c1a3b7',
   '{"sentence":"We ___ hike in the Galilee next summer.","correctAnswer":"are going to","hint":"תוכנית לטיול","rule":"תוכנית: am / is / are going to + פועל"}'),
  ('f6dfb5d1-1a2c-4616-9e78-73852d470b2a',
   '{"sentence":"My brother ___ going to take a lot of photos on the trip.","correctAnswer":"is","hint":"be עם he","rule":"is going to עם he, she, it"}'),
  ('0df9c851-08bc-468c-b67d-1991a5163bf7',
   '{"sentence":"What time ___ the bus going to leave?","correctAnswer":"is","hint":"שאלה: be לפני הנושא","rule":"שאלה עם going to: is לפני נושא ביחיד"}'),
  -- adverbs-of-frequency
  ('0d389efb-3499-47fe-9235-923e7b2c347b', '{"rule":"always: תמיד, כל פעם. בא לפני הפועל: I always get up"}'),
  ('f334caf5-d236-412c-a291-38030f7486d5', '{"rule":"never: אף פעם. בא אחרי be: She is never late"}'),
  ('393b1541-5873-4d5c-b5a8-f569e2bed2a2', '{"rule":"rarely: לעתים רחוקות. בא לפני הפועל: We rarely go"}'),
  ('475d613f-299c-474c-8dd1-3b4d38728cfb', '{"rule":"בשאלה: Do + נושא + תדירות + פועל. Do you usually eat...?"}'),
  ('d57a34fd-a65a-42a9-a587-bdc245e1abb9', '{"rule":"תדירות באה אחרי be: He is always tired"}'),
  -- have-to
  ('eddf006e-36b9-4087-830d-1b208a208079', '{"rule":"have to: חובה. you have to be 17"}'),
  ('4811c163-69a1-4302-88eb-e271058451ec', '{"rule":"has to עם he, she, it"}'),
  ('3ff6ca99-c10f-4bff-b11b-df765cee3e43', '{"rule":"don''t have to: לא חובה, אבל מותר"}'),
  ('183234b6-664f-4a11-8efc-8f6853720563', '{"rule":"had to: חובה בעבר"}'),
  ('02ea5b55-3b73-4f3d-b2e7-07c052678cfe', '{"rule":"mustn''t: אסור. don''t have to: לא חובה"}'),
  -- possessive-s
  ('5765310e-3cd0-4faa-aa99-1730d2a2b7cb', '{"rule":"בעלים ביחיד: ''s. Noa''s phone"}'),
  ('d5bf53c7-a6da-47a3-85ad-cb077f7cc8aa', '{"rule":"רבים שנגמרים ב-s: רק גרש. my parents'' house"}'),
  ('e4d56753-d623-4d40-8259-7697628dc69f', '{"rule":"רבים בלי s בסוף: ''s. the children''s toys"}'),
  ('80f251ba-fe7f-401e-978a-480976739017', '{"rule":"לחפצים ולדברים: of. the end of the film"}'),
  ('e946138d-6bb0-49e1-8b87-9de65de72534', '{"rule":"בעלים ביחיד: ''s. my sister''s car"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Check: fill-ins per topic, and how many have a rule (all of them).
select g.slug, count(*) as fill_ins, count(*) filter (where e.content ? 'rule') as with_rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug in ('future-going-to', 'adverbs-of-frequency', 'have-to', 'possessive-s') and e.type = 'fill_blank'
group by g.slug order by g.slug;
