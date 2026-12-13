-- 081_b2_grammar_rules_second_half
-- The rest of the B2 course's grammar steps (units B2-7 to B2-11):
-- used-to-would, present-perfect-continuous, wish-if-only,
-- causative-have-get and future-continuous-perfect.
-- - used-to-would: "I ___ live in Tel Aviv, but I moved" was the same
--   sentence as a word order in the set. It becomes a school sentence (the
--   unit's words are about education), with its own accepted answers.
-- - Five hints spelled out the answer's slot ("been + ing", "will + ___ +
--   צורה שלישית", "will + ___ + ing", "___ + דבר + צורה שלישית", "אחרי
--   didn't: בלי d בסוף"); they now name the meaning instead.
-- - None of the 27 fill-ins had a rule. Every fill-in gets one ("למה: ...").
-- - The last A2 fill-ins without a rule (past-simple, present-continuous)
--   get one too, and "look בצורת ing" (which named the answer) changes.
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- used-to-would (B2-7, "פעם")
  ('e5767116-5867-4c0f-a6c8-299ab2e04aea',
   '{"sentence":"Our school ___ start at eight, but now it starts at half past eight.","correctAnswer":"used to","acceptedAnswers":[],"hint":"מצב שהיה בעבר וכבר לא נכון","rule":"used to + פועל: מה שהיה פעם ולא עוד"}'),
  ('020abdb6-3f51-4a6b-90d2-3d752a975e17', '{"rule":"would + פועל לפעולה שחזרה בעבר (גם used to מתאים)"}'),
  ('68762cf6-7085-4ae0-a2f2-4a3dab903b09', '{"rule":"שאלה: Did + נושא + use to + פועל"}'),
  ('b61d8b2f-fe13-4586-ab90-fbb1fa14600e', '{"rule":"used to + פועל: הרגל שהיה ונפסק"}'),
  ('1d4e0c88-9554-45c0-a0b1-f303ea019fa3', '{"hint":"שלילה עם used to","rule":"אחרי did / didn''t: use to, בלי d"}'),
  ('53c3f09e-c4f5-483d-aed7-451cb97c9763', '{"rule":"מצב בעבר: there used to be. עם מצבים לא משתמשים ב-would"}'),
  ('e641974f-2cd8-4ca3-aacd-88a90501798f', '{"rule":"would + פועל לפעולה שחזרה בעבר (גם used to מתאים)"}'),
  -- present-perfect-continuous (B2-8, "בריאות ושינה")
  ('394971a2-4beb-4585-9030-e83c1ab28088', '{"hint":"פעולה שהתחילה בעבר ועוד נמשכת","rule":"have / has been + ing: פעולה שנמשכת עד עכשיו"}'),
  ('45b90f98-b379-427e-a3a3-163b5ff59eb2', '{"hint":"שאלה, עם you","rule":"שאלה: How long + have / has + נושא + been + ing?"}'),
  ('62f7b0f6-369a-4819-ae27-4fc978f14ddd', '{"rule":"since + נקודת התחלה: since 2021"}'),
  ('d2e53284-8ebd-4229-9ace-edf389edd389', '{"rule":"for + משך זמן: for hours"}'),
  ('e02d8c93-5e34-41f1-8933-36505b079048', '{"rule":"פעלי מצב (know, like, believe) לא באים עם ing: I''ve known"}'),
  -- wish-if-only (B2-9, "משאלות וחרטות")
  ('f4585e11-c67f-4539-95d3-3aea8f73638b', '{"rule":"משאלה על ההווה: wish + עבר פשוט. know → knew"}'),
  ('dc2628bc-7a45-4b75-822a-bd8a3b18c3a7', '{"rule":"חרטה על העבר: wish + had + צורה שלישית"}'),
  ('4332fa6a-f495-41e2-88ac-e5edb80ef42d', '{"rule":"If only = wish, חזק יותר. על ההווה: עבר פשוט"}'),
  ('7ba6543d-4d3e-46d2-8a58-e2efbf06b760', '{"rule":"wish + would: רוצים שמישהו אחר ישנה התנהגות"}'),
  ('a2518fb4-8ea9-4227-b51b-dd46f2655976', '{"rule":"wish + could: משאלה על יכולת בהווה"}'),
  -- causative-have-get (B2-10, "שירותים ותיקונים")
  ('d8531926-be0d-4582-9409-b1df7561f0f3', '{"rule":"have + דבר + צורה שלישית: מישהו אחר עושה את זה בשבילנו"}'),
  ('9ab2bf0c-6ccc-408d-b632-94c6092375b7', '{"rule":"had + דבר + צורה שלישית: had the roof repaired"}'),
  ('23ea5be4-0d2e-4ec4-9e6a-bbfa40fa6708', '{"hint":"לגרום שמישהו יעשה משהו","rule":"get / have + דבר + צורה שלישית: get it checked"}'),
  ('c60a21c1-1fd8-44a9-98b1-4fce8db2a255', '{"rule":"have בעבר: had her hair done"}'),
  ('b2cc197f-6ca0-4e22-bce7-1275968b74bf', '{"rule":"have + דבר + צורה שלישית גם למשהו רע שקרה לנו: had his wallet stolen"}'),
  -- future-continuous-perfect (B2-11, "קריירה")
  ('cb1a4b45-8be0-4fa7-b6b1-c683d12d6756', '{"rule":"will be + ing: באמצע פעולה ברגע מסוים בעתיד"}'),
  ('d6381808-9152-4785-936d-4c36cc9a362f', '{"hint":"משהו שכבר יסתיים עד זמן מסוים","rule":"will have + צורה שלישית: יסתיים עד זמן מסוים בעתיד"}'),
  ('d83c65c8-548c-40bc-af23-f40f1d79571b', '{"hint":"באמצע פעולה בעתיד","rule":"will be + ing: באמצע פעולה בעתיד"}'),
  ('821048e4-79b3-4f01-890a-b930b3cef4d9', '{"rule":"אחרי by the time / when / before בעתיד: הווה פשוט, לא will"}'),
  ('e3eab251-036f-4eb3-908c-5526c6d9bee7', '{"rule":"read → read → read. will have read"}'),
  -- past-simple (A2-1) and present-continuous (A2-2): the A2 fill-ins that
  -- an earlier seed left without a rule
  ('d50743df-8610-40cf-9612-edef987ed6d7', '{"rule":"go → went: עבר לא רגיל"}'),
  ('1f974af2-40e3-485b-a584-a9c45bd314a5', '{"rule":"שאלה בעבר: Did + נושא + פועל בסיס"}'),
  ('597e8a33-011d-46e1-95c9-39c71eb714b5', '{"rule":"see → saw: עבר לא רגיל"}'),
  ('44ca2a89-a547-40a8-b6af-627d94feff0b', '{"rule":"פועל רגיל בעבר: מוסיפים ed. visit → visited"}'),
  ('4f8136b7-dd1d-462a-9379-f61df3507400', '{"rule":"שלילה בעבר: didn''t + פועל בסיס (didn''t eat, לא didn''t ate)"}'),
  ('d5428243-f876-4dfc-b9ea-34310073f882', '{"rule":"שאלה בעבר: מילת שאלה + did + נושא + פועל בסיס"}'),
  ('8848b3fb-d0af-4e0e-b5cc-fa474f3eb642', '{"rule":"שאלה בהווה מתמשך: Are + you + ing?"}'),
  ('9839b8f2-2d56-4ae0-a1cc-ae4b81a97549', '{"rule":"is + ing עם he, she, it (the baby)"}'),
  ('acf6f861-dd96-47d7-be31-84b5519c1e32', '{"rule":"קורה עכשיו: it is + ing"}'),
  ('3283a5d2-06b3-41dc-85ae-5e27c3d99ac7', '{"hint":"פעולה שקורה עכשיו","rule":"am / is / are + פועל עם ing: I''m looking"}'),
  ('f48abbfd-b0ce-4d04-9fed-ddb720e3c717', '{"rule":"are + ing עם we, you, they"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Check: fill-ins per topic, and how many have a rule (all of them).
select g.slug, count(*) as fill_ins, count(*) filter (where e.content ? 'rule') as with_rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug in ('past-simple', 'present-continuous', 'used-to-would', 'present-perfect-continuous', 'wish-if-only', 'causative-have-get', 'future-continuous-perfect')
  and e.type = 'fill_blank'
group by g.slug order by g.slug;
