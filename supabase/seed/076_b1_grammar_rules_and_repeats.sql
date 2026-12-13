-- 076_b1_grammar_rules_and_repeats
-- The first B1 grammar steps (units B1-1 to B1-5): present-perfect,
-- past-continuous, present-perfect-vs-past-simple, first-conditional and
-- future-will.
-- - Three fill-ins were the same sentence as a word order in the same set
--   ("I have never eaten sushi", "I was cooking when she called", "If it
--   rains, I will stay home"). They become sentences about the unit's theme:
--   an experience, a trip that went wrong, money.
-- - One hint gave the answer ("פסוקית if בהווה פשוט: leave").
-- - None of the 31 fill-ins had a rule, so the explanation after a mistake
--   only repeated the hint. Every fill-in gets one ("למה: ...").
-- A replaced sentence also replaces its accepted answers, so the old
-- sentence's alternatives (was making, tried) are not accepted for the new one.
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- present-perfect (B1-1, "חוויות")
  ('b44cd692-9299-4ba9-88bc-a8c7eba8d271',
   '{"sentence":"I have never ___ a horse. (ride)","correctAnswer":"ridden","acceptedAnswers":[],"hint":"צורה שלישית של פועל לא רגיל","rule":"have / has + צורה שלישית: ride → rode → ridden"}'),
  ('a112b924-f2da-4435-9795-1ddfbc4e28ee', '{"rule":"since + נקודת התחלה: since 2015, since Monday"}'),
  ('a0d98bd6-d795-49ab-8f20-c21aa922c0b9', '{"rule":"they + have + צורה שלישית: they have finished"}'),
  ('73f0815e-662e-4117-8633-0653389438f6', '{"rule":"we + have + צורה שלישית: we have known"}'),
  ('890f816d-f0a6-407d-8876-b11c638680eb', '{"rule":"be → was → been. Has she ever been to...?"}'),
  ('9ce50532-9589-4061-9564-bdf04ac4e38d', '{"rule":"since + נקודת התחלה: since last summer"}'),
  ('8edc9e4e-8d4a-4500-b9e7-b4f346e90f4d', '{"rule":"for + משך זמן: for six years, for a week"}'),
  -- past-continuous (B1-2, "כשמשהו משתבש")
  ('4885d3fc-68f5-4b67-bd56-869088728de1',
   '{"sentence":"We ___ for the train when the station closed. (wait)","correctAnswer":"were waiting","acceptedAnswers":[],"hint":"פעולה שהייתה באמצע כשמשהו קרה","rule":"was / were + ing לפעולה שהייתה באמצע, ועבר פשוט למה שקטע אותה"}'),
  ('03a14e80-bd1a-48a8-935f-2d0a6a3ccf31', '{"rule":"שאלה: Were + you / we / they + ing"}'),
  ('c296731c-e588-464a-9b45-5ba74ddb7616', '{"rule":"שתי פעולות באותו זמן: was + ing ... while ... was + ing"}'),
  ('1013289b-8a23-4ec7-942a-e57c68555fc1', '{"rule":"was עם I, he, she, it. were עם you, we, they"}'),
  ('d5cc06ca-74d6-400d-b854-e88d8c4deb2b', '{"rule":"שאלה: What + were + you + ing?"}'),
  ('ccd5e93c-f730-414f-83dc-f495c2cf24be', '{"rule":"were + פועל עם ing: were sleeping"}'),
  ('8275ad6e-d711-4a37-8ba5-0d6d15d2da42', '{"rule":"שלילה: wasn''t / weren''t + ing"}'),
  -- present-perfect-vs-past-simple (B1-3, "ראיון עבודה")
  ('ead3a38d-3791-42a0-8138-085a35dd5d56', '{"rule":"present perfect כשהתוצאה עדיין כאן: I have lost my keys (ועדיין אין לי)"}'),
  ('186a73cb-6b21-46a3-8a62-df5b34f348a4', '{"rule":"עם זמן שנגמר (last, ago, yesterday): עבר פשוט"}'),
  ('8c3b1bce-ab34-4521-83f9-90aaf16d945f', '{"rule":"ever לשאלה על ניסיון בחיים: Have you ever...?"}'),
  ('fcb04918-7872-4450-8264-06cdc5f0caea', '{"rule":"ago: עבר פשוט. She finished two hours ago"}'),
  ('0f248abf-c4f3-407b-9905-c67a8c7a4cb7', '{"rule":"read → read → read: אותה כתיבה, הגייה אחרת"}'),
  -- first-conditional (B1-4, "כסף")
  ('f787958a-d25b-4e59-9058-7c2a13c3c958',
   '{"sentence":"If you save fifty shekels a week, you ___ have enough by the summer.","correctAnswer":"will","acceptedAnswers":["can"],"hint":"התוצאה","rule":"תנאי ראשון: if + הווה פשוט, will + פועל בתוצאה"}'),
  ('48788c77-d79d-4176-989b-7c673711ce4a', '{"rule":"אחרי if: הווה פשוט, גם כשמדברים על העתיד"}'),
  ('ca205cdb-1ed6-41b6-8711-bf47e2d87486', '{"rule":"אחרי if: הווה פשוט. if it is cold"}'),
  ('5405d9fd-ae3c-4699-85ce-0a4cc62672a5', '{"hint":"פסוקית התנאי","rule":"אחרי if: הווה פשוט, לא will. If you leave now..."}'),
  ('a3e445a8-c872-4171-9b6a-69eabe3b4801', '{"rule":"התוצאה: will + פועל. She will be angry"}'),
  ('1d70cf92-5401-4ab0-b845-02e6b45197ea', '{"rule":"אחרי if: הווה פשוט. if it is sunny"}'),
  ('9c9e6487-31ce-4011-b45b-cbd6b2e7948e', '{"rule":"אחרי if: הווה פשוט, ועם it מוסיפים s: costs"}'),
  -- future-will (B1-5, "תכנון נסיעה")
  ('b0319102-c5aa-4b9c-b5a3-f1388f416ff0', '{"rule":"will להחלטה של הרגע"}'),
  ('7c71d686-0f09-4c6f-bc79-254a94ac6d8e', '{"rule":"won''t = will not, להבטחה שלא"}'),
  ('7ac06aee-7e02-4e24-8375-ba05d268f9eb', '{"rule":"will לתחזית ולדעה על העתיד: I think, do you think"}'),
  ('5899fac1-ebe3-4f98-9327-35039c16d8e9', '{"rule":"תוכנית שכבר הוחלטה: going to, לא will"}'),
  ('d36cefcd-0d84-41ce-affa-6cf66187d68b', '{"rule":"Will you...? לבקשה"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Two A2 sentences replaced in 072 and 074 kept the old sentence's accepted
-- answers, which do not fit the new one: "We are visiting hike in the
-- Galilee" and "the less expensive shop" (a superlative needs least).
update public.exercises set content = jsonb_set(content, '{acceptedAnswers}', '["will"]'::jsonb)
where id = '033e5d55-cbeb-449c-8462-c4f105c1a3b7' and type = 'fill_blank';
update public.exercises set content = jsonb_set(content, '{acceptedAnswers}', '["least"]'::jsonb)
where id = '3ae37040-8590-4bd1-9509-f829c322965f' and type = 'fill_blank';

-- Check: fill-ins per topic, and how many have a rule (all of them).
select g.slug, count(*) as fill_ins, count(*) filter (where e.content ? 'rule') as with_rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug in ('present-perfect', 'past-continuous', 'present-perfect-vs-past-simple', 'first-conditional', 'future-will')
  and e.type = 'fill_blank'
group by g.slug order by g.slug;
