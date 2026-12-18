-- 083_a1_grammar_rules
-- The nine A1 course grammar steps: verb-to-be, possessive-adjectives,
-- there-is-there-are, present-simple, plurals, articles, imperatives,
-- object-pronouns and question-words.
-- - Four fill-ins were the same sentence as a word order in their set ("The
--   sun is very hot today", "I have two children", "This is my book", "She
--   works in a hospital"). Each becomes a sentence about its unit's theme,
--   with its own accepted answers.
-- - Five hints gave the answer away ("צורה מקוצרת של do not", "מוסיפים
--   -es", "מוסיפים s", "בלי s", "There ___ + כמה דברים"); they now point to
--   the person or the meaning, and the form moves into the rule.
-- - None of the 55 fill-ins had a rule. Every fill-in gets one, in short
--   words for beginners ("למה: ...").
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- verb-to-be (A1-1, "נעים להכיר")
  ('824e3942-9aa3-4d9a-b9de-571aa7a82387', '{"rule":"he / she / it + is"}'),
  ('e3904047-bde2-4cdb-90e0-10ef444ef6d8', '{"rule":"I + am"}'),
  ('744e252a-33d6-4b1c-bd6e-2535f4fe79e3', '{"rule":"you / we / they + are"}'),
  ('12492e0c-fbd5-45bd-9735-7111621ccd57', '{"rule":"my brother = he, לכן is"}'),
  ('ece74565-e14c-4c52-bb1e-5ff9df53b5a0', '{"rule":"we + are"}'),
  ('963d717a-6a33-41e2-8b38-ed87e13a0d0e', '{"rule":"I + am, גם בשלילה: I am not"}'),
  ('930eb787-8f4c-48d0-898a-1acc26e83c85', '{"rule":"בשאלה be בא ראשון. your parents = they, לכן Are"}'),
  -- possessive-adjectives (A1-2, "המשפחה שלי")
  ('e1111607-4388-4436-91a6-3e9b98a2648f',
   '{"sentence":"This is my brother, and this is ___ wife.","correctAnswer":"his","acceptedAnswers":[],"hint":"של my brother (הוא)","rule":"his = שלו"}'),
  ('ecf3c584-6907-4dcf-b85e-ad784770645c', '{"rule":"their = שלהם / שלהן"}'),
  ('cf29eac3-3fe3-4cc4-a029-e298de4ec15f', '{"rule":"its = שלו לחיה או לדבר. it''s (עם גרש) = it is"}'),
  ('d2e66b59-35da-4193-874b-0aa9d8dd3c61', '{"rule":"her = שלה"}'),
  ('a685a1cc-07a3-43d6-94b1-e4645be5150d', '{"rule":"our = שלנו"}'),
  ('c76b1630-cc88-4d88-b11e-13952bf981f8', '{"rule":"the children = they, לכן their"}'),
  ('a33884e4-0f45-4cc7-8f17-1977854b496d', '{"rule":"the tree = it, לכן its"}'),
  -- there-is-there-are (A1-3, "החדר שלי")
  ('c08c2c10-b374-4b2a-a3ba-2384fdd48c0b', '{"rule":"יש + דבר אחד: There is"}'),
  ('4d839c7d-5658-4a2f-900c-453e9309270e', '{"hint":"יש, ברבים","rule":"יש + כמה דברים: There are"}'),
  ('43233a0d-e738-4bce-89d1-4c02523ce939', '{"rule":"שאלה: Is there + דבר אחד?"}'),
  ('1475a281-4f59-4583-96b9-d45bc6f33743', '{"rule":"milk לא נספר, לכן ביחיד: There isn''t any milk"}'),
  ('2a354491-6149-40e9-a047-21328519b73f', '{"rule":"תשובה קצרה ברבים: No, there aren''t"}'),
  -- present-simple (A1-4, "היום שלי")
  ('846b69e5-f85f-4d79-8d0a-f2127b66db72',
   '{"sentence":"My mother ___ up at six every day. (get)","correctAnswer":"gets","acceptedAnswers":[],"hint":"get עם she","rule":"he / she / it בהווה פשוט: פועל + s"}'),
  ('87ca0247-cd7f-4ee7-8bb9-33f12b6e8a3b', '{"hint":"שלילה עם I","acceptedAnswers":["do not"],"rule":"שלילה עם I / you / we / they: don''t + פועל"}'),
  ('30115403-256b-487c-b7f1-0772127265a3', '{"rule":"שאלה עם you: Do + you + פועל?"}'),
  ('e63d3ea5-ccd5-463b-9cf7-8dafc75f983e', '{"hint":"drink עם he","rule":"he / she / it: פועל + s. drink → drinks"}'),
  ('54cd6374-c6f7-4742-9a51-b15c4920212a', '{"hint":"go עם they","rule":"I / you / we / they: הפועל בלי s"}'),
  ('f90861a3-3efc-4fc8-b7fc-64861aa19a54', '{"rule":"שלילה עם he / she / it: doesn''t + פועל (בלי s)"}'),
  ('f6d4b594-79fa-4ec8-be56-345c6dbc6cd6', '{"rule":"שאלה עם you: Do + you + פועל?"}'),
  -- plurals (A1-5, "אוכל וקניות")
  ('451eb872-801a-49a6-af21-9f14cb7a2d38',
   '{"sentence":"Can I have three ___, please? (tomato)","correctAnswer":"tomatoes","acceptedAnswers":[],"hint":"tomato ברבים","rule":"מילה שנגמרת ב-o מקבלת לרוב es: tomato → tomatoes"}'),
  ('997f0ae5-3aad-45f0-ae6b-9dbc44bb9ef5', '{"rule":"רבים רגיל: מוסיפים s. book → books"}'),
  ('5ee1186b-8209-4d7f-a38c-32c79b904896', '{"rule":"woman → women: רבים לא רגיל"}'),
  ('be77d5fb-42f0-4b3d-b80c-47ed14b04e1d', '{"rule":"two = יותר מאחד, לכן מוסיפים s"}'),
  ('f71bbedc-aa35-44df-a510-a96b2069b886', '{"rule":"שתי ידיים = רבים: hand → hands"}'),
  ('6d7e5d51-ea4c-4448-90fa-210f0548dde4', '{"hint":"box ברבים","rule":"מילה שנגמרת ב-x, s, sh, ch: מוסיפים es. box → boxes"}'),
  ('f459843b-091a-4789-94e3-f0d6553683b6', '{"rule":"child → children: רבים לא רגיל"}'),
  -- articles (A1-6, "בגדים")
  ('62ecea1d-33c3-41df-846f-835e64e1ab89',
   '{"sentence":"Where is ___ blue shirt I bought yesterday?","correctAnswer":"the","acceptedAnswers":[],"hint":"החולצה שכבר ידוע עליה","rule":"the: דבר מסוים שכבר יודעים עליו"}'),
  ('424037d9-da86-4f5a-ae8b-9820b7bdb059', '{"rule":"an לפני צליל של תנועה (a, e, i, o, u): an elephant"}'),
  ('63a5927e-a00e-4574-b227-097c65cb3ea6', '{"rule":"a לפני צליל של עיצור: a cat"}'),
  ('6ddb1495-1381-4251-877f-7fe686486c67', '{"rule":"an לפני צליל של תנועה: an apple"}'),
  ('fb3bbab9-ad49-4776-87a1-e63f71773a71', '{"rule":"לפני מקצוע באים a / an: a doctor"}'),
  ('472870fd-b643-45f3-8576-7d2946b806f6', '{"rule":"the: הדלת המסוימת שבחדר"}'),
  ('c364b759-0c6d-474e-a0f3-4f56176730f8', '{"rule":"ב-hour לא שומעים את ה-h, לכן an hour"}'),
  -- imperatives (A1-7, "בעיר")
  ('4ca10092-4df7-4da9-afa5-5ea2b0745d4a', '{"rule":"ציווי: הפועל בצורת הבסיס, בלי נושא"}'),
  ('f392f71a-4315-487a-bb3c-a54350963c70', '{"rule":"ציווי בשלילה: Don''t + פועל"}'),
  ('fafcc5fc-f733-4ab7-9c15-b17eaa10420d', '{"rule":"Let''s + פועל: בואו נ..."}'),
  ('6192e667-a1ba-46cd-8fe2-d81f96a5cdd9', '{"rule":"ציווי של to be: Be"}'),
  ('49da1251-bd38-470b-85f7-f26a9a8ed2da', '{"rule":"אחרי Don''t: הפועל בצורת הבסיס"}'),
  -- object-pronouns (A1-8, "מזג אוויר וזמן פנוי")
  ('f009dfa9-aba9-4d86-a223-625824d18d21', '{"rule":"he → him (אותו, לו)"}'),
  ('63c4be06-d7f4-4ff3-afdf-ef1c9c161c70', '{"rule":"she → her (אותה, לה)"}'),
  ('da4f7107-6578-4057-af33-eb8f09dc67bf', '{"rule":"we → us (אותנו, לנו)"}'),
  ('058efe20-d490-4c7c-a145-e5e20f43d4ba', '{"rule":"they → them (אותם, להם)"}'),
  ('9d4a0a17-f9f4-4149-9035-beaf661c145b', '{"rule":"I → me (אותי, לי)"}'),
  -- question-words (A1-9, "אצל הרופא")
  ('0044f09e-0cc1-4718-8ce9-604c62ee2900', '{"rule":"When = מתי"}'),
  ('e23a198e-3794-4875-8310-f800b660f73e', '{"rule":"Where = איפה"}'),
  ('8a1fe07a-f53b-4fdb-be4f-bab310c1f75e', '{"rule":"How many + רבים = כמה (דברים שסופרים)"}'),
  ('c33dc2dd-4baf-4871-9cdc-b9774ebf898a', '{"rule":"Why = למה"}'),
  ('c953ccef-782b-43aa-b775-9a2a26e23fae', '{"rule":"the shop = it, לכן does: What time does it open?"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Check: fill-ins per topic, and how many have a rule (all of them).
select g.slug, count(*) as fill_ins, count(*) filter (where e.content ? 'rule') as with_rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug in ('verb-to-be', 'possessive-adjectives', 'there-is-there-are', 'present-simple', 'plurals',
  'articles', 'imperatives', 'object-pronouns', 'question-words')
  and e.type = 'fill_blank'
group by g.slug order by g.slug;
