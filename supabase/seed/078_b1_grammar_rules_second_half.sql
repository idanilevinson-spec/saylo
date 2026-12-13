-- 078_b1_grammar_rules_second_half
-- The rest of the B1 course's grammar steps (units B1-6 to B1-10):
-- zero-conditional, question-tags, verb-gerund-or-infinitive,
-- may-might-possibility and so-such. None of their 25 fill-ins had a rule,
-- so the explanation after a mistake only repeated the hint. Every fill-in
-- gets one ("למה: ..."). Two hints named the answer's form outright
-- ("enjoy + ing", "mind + ing"); they now ask the question the other
-- fill-ins in the set ask ("איזו צורה באה אחרי ...?").
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- zero-conditional (B1-6, "דירה חדשה")
  ('9b186206-71f4-4d91-a0a7-cd730614b72b', '{"rule":"תנאי אפס, עובדה שתמיד נכונה: if + הווה פשוט, הווה פשוט"}'),
  ('259ef2a3-0723-4300-9e27-2b99cd711615', '{"rule":"בתנאי אפס גם התוצאה בהווה פשוט: they get tired"}'),
  ('3e84764b-7e35-404c-a2ae-73acad4788eb', '{"rule":"שלילה בהווה פשוט: don''t / doesn''t + פועל"}'),
  ('1386b299-c441-429c-a657-6622164300e2', '{"rule":"when במקום if כשזה קורה בכל פעם: When I''m stressed..."}'),
  ('9cf2adb7-8136-48eb-92ff-591b22b1ff00', '{"rule":"הווה פשוט עם he, she, it: מוסיפים s. the machine stops"}'),
  -- question-tags (B1-7, "אוכלים בחוץ")
  ('9f70377c-6919-43aa-806d-afb4e12671cc', '{"rule":"משפט חיובי, זנב שלילי עם אותו פועל: It''s ..., isn''t it?"}'),
  ('01e4d86b-1eb3-411f-b07a-4e05b7de73cd', '{"rule":"משפט שלילי, זנב חיובי: You don''t ..., do you?"}'),
  ('c19d470a-59dc-44ec-adb3-fca2d20fdf63', '{"rule":"הווה פשוט עם she: הזנב הוא doesn''t she?"}'),
  ('24e98d1d-f080-42f5-93a7-e0fea1b1ed50', '{"rule":"עבר פשוט: הזנב הוא didn''t / did"}'),
  ('17f0ffb2-9139-4226-afc0-674dfd9accf3', '{"rule":"עם can, will, should חוזרים על אותה מילה בזנב: can''t you?"}'),
  -- verb-gerund-or-infinitive (B1-8, "מה שאתם אוהבים")
  ('a1c4dcd2-9c39-4a83-be41-03bc88add3aa', '{"hint":"איזו צורה באה אחרי enjoy?","rule":"אחרי enjoy, finish, mind: פועל עם ing"}'),
  ('7d1fc564-a6c1-48a5-8b30-15dad28cdbfd', '{"rule":"אחרי decide, want, hope: to + פועל"}'),
  ('477f1a62-656d-415d-ae15-e7826e0f9212', '{"hint":"איזו צורה באה אחרי mind?","rule":"Would you mind + ing: בקשה מנומסת"}'),
  ('a76b2839-f157-4c04-960f-a273d34bd436', '{"rule":"אחרי hope: to + פועל"}'),
  ('53dd97f3-b4fb-44af-a748-37ee82867edc', '{"rule":"אחרי מילת יחס (at, in, about): פועל עם ing"}'),
  -- may-might-possibility (B1-9, "מטרות ושינויים")
  ('bf019140-ea9a-4788-b0b4-27dcd3b45917', '{"rule":"might / may + פועל: אולי, לא בטוח"}'),
  ('73633e56-80f7-487f-88ee-6a8f1dfaae1d', '{"rule":"may / might גם להווה: He may be in a meeting"}'),
  ('57c7ed6f-476d-46c0-be54-085037b658a7', '{"rule":"שלילה: might not / may not, בלי don''t"}'),
  ('ce2ed561-24a2-4c91-8ddf-623910c8a9ef', '{"rule":"Maybe בתחילת משפט, ואחריו משפט רגיל. may בא לפני פועל"}'),
  ('40d60f67-564c-4493-bf10-2ab55835f910', '{"rule":"אחרי might / may: פועל בצורת הבסיס, בלי to ובלי s"}'),
  -- so-such (B1-10, "טכנולוגיה וחדשות")
  ('9ca794c2-30da-4b8b-a9f1-cdbf68f28ac3', '{"rule":"so + שם תואר: so hot"}'),
  ('b584b1f9-7985-430e-8c36-5ab7e496cb50', '{"rule":"such + a + שם תואר + שם עצם: such a good teacher"}'),
  ('445d95a9-9831-4695-a888-a5e484a02678', '{"rule":"such + an + שם תואר + שם עצם: such an easy question"}'),
  ('05b71478-efb6-48a4-b790-3e1c6ff46683', '{"rule":"so + שם תואר + that: so happy that..."}'),
  ('f2b295dd-96b8-4837-8218-3373cc9ae0d9', '{"rule":"לפני שם עצם: such a. לפני שם תואר לבד: so"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Check: fill-ins per topic, and how many have a rule (all of them).
select g.slug, count(*) as fill_ins, count(*) filter (where e.content ? 'rule') as with_rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug in ('zero-conditional', 'question-tags', 'verb-gerund-or-infinitive', 'may-might-possibility', 'so-such')
  and e.type = 'fill_blank'
group by g.slug order by g.slug;
