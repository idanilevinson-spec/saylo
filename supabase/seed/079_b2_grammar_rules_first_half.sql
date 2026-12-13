-- 079_b2_grammar_rules_first_half
-- The first six B2 grammar steps (units B2-1 to B2-6): second-conditional,
-- passive-voice, reported-speech, relative-clauses, modals-of-deduction and
-- past-perfect.
-- - In every one of them a fill-in was the same sentence as a word order in
--   the same set ("If I were you, I would apologize", "The meal was cooked
--   by the chef", "She said she was tired", "The man who called is my
--   uncle", "She must be tired", "She had already left"). Each becomes a
--   sentence about its unit's theme, with its own accepted answers (a
--   replaced sentence must not keep the old one's alternatives).
-- - None of the 42 fill-ins had a rule, so the explanation after a mistake
--   only repeated the hint. Every fill-in gets one ("למה: ...").
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- second-conditional (B2-1, "אילו")
  ('29b8ddc0-817c-4396-9acb-749ed8b282a0',
   '{"sentence":"If public transport ___ free, more people would leave their cars at home. (be)","correctAnswer":"were","acceptedAnswers":["was"],"hint":"מצב דמיוני, עם be","rule":"בתנאי שני: if + were (גם was מקובל בדיבור)"}'),
  ('459bf402-29ec-41d7-bced-ca2a8f16604e', '{"rule":"תנאי שני: if + עבר פשוט, would + פועל בתוצאה"}'),
  ('332dc23e-767f-444d-98a9-b931bbbba885', '{"rule":"אחרי if בתנאי שני: עבר פשוט, גם כשמדברים על דמיון"}'),
  ('55a13452-15e0-4a70-bcc7-c8f2e47ff947', '{"rule":"have בעבר: had. If I had a car..."}'),
  ('73de2fca-30cc-44fe-aa45-02b59d7d474a', '{"rule":"בתוצאה של תנאי שני: would + פועל"}'),
  ('78d80266-ed7e-464f-9047-61716884c960', '{"rule":"study בעבר: studied (y אחרי עיצור הופך ל-ied)"}'),
  ('fbff010b-48be-4e25-a0c4-ba55c9bf7691', '{"rule":"can בתנאי שני הופך ל-could"}'),
  -- passive-voice (B2-2, "הסביבה")
  ('c392d16a-00a4-40b5-9f6c-bfd64e99bbcc',
   '{"sentence":"Millions of plastic bottles ___ thrown away every day.","correctAnswer":"are","acceptedAnswers":[],"hint":"סביל בהווה, ברבים","rule":"סביל בהווה: am / is / are + צורה שלישית"}'),
  ('a8bba1de-1a5f-4c83-bb9a-255e379008dc', '{"rule":"סביל בהווה ביחיד: is + צורה שלישית"}'),
  ('0bd58015-52a6-48ea-a7e2-4edfe0fb8c42', '{"rule":"סביל בעבר: was / were + צורה שלישית"}'),
  ('9b5d2607-e09d-4004-81e7-6d6690036040', '{"rule":"סביל בעבר ביחיד: was + צורה שלישית"}'),
  ('87384ce3-0031-4779-b49c-b22048231397', '{"rule":"סביל בהווה ברבים: are + צורה שלישית"}'),
  ('92e3544b-0a05-4cd8-93fb-9cbd0ebe6bab', '{"rule":"send → sent → sent. were sent"}'),
  ('6196f685-3ae8-40ae-adcf-5fa758a26e8e', '{"rule":"every day = הרגל, לכן סביל בהווה: is cleaned"}'),
  -- reported-speech (B2-3, "חדשות ורשתות")
  ('c33ceec0-3385-41db-b69c-655bb49cd16d',
   '{"sentence":"The minister said the new law ___ start in May. (will)","correctAnswer":"would","acceptedAnswers":[],"hint":"will בדיבור עקיף","rule":"בדיבור עקיף הזמן זז אחורה: will → would"}'),
  ('9bec2b4a-db9a-4d32-aab6-3caf68fba45f', '{"rule":"will → would בדיבור עקיף"}'),
  ('fba9c97c-f46c-48ba-9db6-f6fdd3b6a7c0', '{"rule":"שאלת כן/לא בדיבור עקיף: asked if + נושא + פועל, וה-be זז אחורה"}'),
  ('7f125053-99f2-4fba-b650-15c7b6598046', '{"rule":"am / is → was בדיבור עקיף"}'),
  ('0382432c-e40a-4b00-9036-601c64a69b61', '{"rule":"will → would בדיבור עקיף"}'),
  ('b6b43419-2547-4efd-b436-70fd283478cc', '{"rule":"can → could בדיבור עקיף"}'),
  ('efd6336f-e125-48e0-a628-a88512fce8da', '{"rule":"הווה פשוט → עבר פשוט: like → liked, ובלי do"}'),
  -- relative-clauses (B2-4, "אמנות ותרבות")
  ('8551e2a7-2d15-4504-ad59-cda9a075c303',
   '{"sentence":"The singer ___ won the prize is only nineteen.","correctAnswer":"who","acceptedAnswers":["that"],"hint":"כינוי זיקה לאנשים","rule":"לאנשים: who (או that)"}'),
  ('72040e99-7086-46ed-95b2-605064cbccb5', '{"rule":"למקום: where. the house where I grew up"}'),
  ('46a4a98c-7a93-4ad6-91cd-d1aac525fbaa', '{"rule":"שייכות, \"שה... שלו\": whose + שם עצם"}'),
  ('af1d91a6-3ecc-4db1-8081-b7c409015f51', '{"rule":"לדברים: that או which"}'),
  ('f70d805b-5893-4083-bcc9-4148bc64654a', '{"rule":"לאנשים: who (או that)"}'),
  ('1379cc88-541c-4453-b381-c5877bc568ac', '{"rule":"למקום: where. the café where we met"}'),
  ('701dfda0-6cac-442a-b8fe-5e0b9c19bbc4', '{"rule":"whose + שם עצם: the boy whose bike..."}'),
  -- modals-of-deduction (B2-5, "להסיק מסקנות")
  ('c51e850f-f162-4de4-a3ff-e5df9afbb54b',
   '{"sentence":"The window is broken. Someone ___ have climbed in.","correctAnswer":"must","acceptedAnswers":[],"hint":"מסקנה בטוחה על העבר","rule":"must have + צורה שלישית: בטוחים שזה קרה"}'),
  ('51d46873-9690-4fb5-9a73-90fb475fb8fc', '{"rule":"can''t be: בטוחים שזה לא נכון"}'),
  ('9296224a-ced9-4f96-b33c-32521f3a50f7', '{"rule":"might / may / could have + צורה שלישית: אולי זה קרה"}'),
  ('2b52aad9-def0-4eee-b97a-8bc00ab21325', '{"rule":"must be: מסקנה בטוחה מתוך סימן (the lights are on)"}'),
  ('334d210e-4d71-4785-b650-c06b57e8adb8', '{"rule":"can''t be: בטוחים שלא. ההפך של must be"}'),
  ('a6233545-64b3-4773-84cd-ba2b360b88c9', '{"rule":"might / may / could be: אולי, לא בטוחים"}'),
  ('095ac3d3-e6dd-419e-ab50-7eefd656ed04', '{"rule":"must have + צורה שלישית: מסקנה בטוחה על העבר"}'),
  -- past-perfect (B2-6, "לספר סיפור")
  ('2e14c357-b090-4ace-994c-c1c82f40cf8b',
   '{"sentence":"By the time I found the right platform, my train ___ left.","correctAnswer":"had","acceptedAnswers":["had already"],"hint":"מה קרה קודם","rule":"had + צורה שלישית: מה שקרה לפני רגע אחר בעבר"}'),
  ('ab0d0d10-f8ac-41bc-8b18-e26a77beb1cb', '{"rule":"had + צורה שלישית: השכחה קרתה לפני שהבנתי"}'),
  ('d407cf27-d954-4a24-bc8f-ba0de98c23e7', '{"rule":"had + צורה שלישית לסיבה שקדמה למצב בעבר"}'),
  ('ae8639cf-9737-4b74-a12c-14e1f0b48919', '{"rule":"had + צורה שלישית: הסרט התחיל לפני שהגענו"}'),
  ('4313e0f0-623c-4a00-b3e4-9c30a9f05c2f', '{"rule":"see → saw → seen. had never seen"}'),
  ('5e85c58e-f5d9-4fa6-8ea1-23534a30e6ba', '{"rule":"had + צורה שלישית: escaped"}'),
  ('2ae1777d-0a08-47d6-a8b9-52832cd09433', '{"rule":"שאלה בעבר מושלם: Had + נושא + צורה שלישית"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Check: fill-ins per topic, and how many have a rule (all of them).
select g.slug, count(*) as fill_ins, count(*) filter (where e.content ? 'rule') as with_rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug in ('second-conditional', 'passive-voice', 'reported-speech', 'relative-clauses', 'modals-of-deduction', 'past-perfect')
  and e.type = 'fill_blank'
group by g.slug order by g.slug;
