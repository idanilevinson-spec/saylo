-- 084_c2_grammar_rules
-- The nine C2 course grammar steps: mixed-conditionals, subjunctive,
-- gerunds-infinitives-meaning, nominalisation, ellipsis-substitution,
-- hedging, conditionals-without-if, dependent-prepositions and
-- discourse-markers. With this seed every grammar fill-in in the course,
-- A1 to C2, has a rule.
-- - Three fill-ins repeated a word order in their set ("I would be rich
--   now", "I suggest that he arrive early", "It would seem that ..."). Each
--   becomes a sentence about its unit's theme, with its own accepted answers.
-- - Five hints spelled out the answer's slot or form ("___ that: בתנאי ש",
--   "That ___", "___ to", "It is ___ that", "remember + ing"); they now name
--   the meaning instead.
-- - In the hedging set "shows" was accepted for "The data ___ that ...",
--   which is the opposite of hedging; it is no longer accepted.
-- - 49 of the 51 fill-ins had no rule. Every one gets one ("למה: ...").
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- mixed-conditionals (C2-1, "חשיבה ובחירה")
  ('ae3e2735-ef56-4b90-ad56-f3402e81f106',
   '{"sentence":"If I had trusted my first instinct, I ___ be in a better position now.","correctAnswer":"would","acceptedAnswers":["might","could"],"hint":"תנאי בעבר, תוצאה בהווה","rule":"תנאי מעורב: if + had + צורה שלישית, would + פועל בסיס (now)"}'),
  ('288e8ecb-b9f5-4f6b-afe1-d40d05980b12', '{"rule":"מצב קבוע (weren''t) → תוצאה בעבר: would have + צורה שלישית"}'),
  ('fe838733-b2c3-4fef-90a7-a7deec1d5cd9', '{"rule":"אחרי wouldn''t have: צורה שלישית. miss → missed"}'),
  ('2e221e49-cad1-49a6-9eaf-d55639c8db29', '{"rule":"עבר שלא קרה → תוצאה עכשיו: would + פועל בסיס"}'),
  ('ec9ae14d-f5e1-49f0-9e12-797475bd6a4b', '{"rule":"תכונה קבועה בהווה בצד של if: were / weren''t"}'),
  ('f0ce2c27-bade-4401-8784-d4cc30be070b', '{"rule":"תוצאה שקורית עכשיו: wouldn''t be + ing"}'),
  ('d5eb05ac-3038-45cf-8be5-7f8879be1c01', '{"rule":"מצב קבוע (spoke) → תוצאה בעבר: would have + צורה שלישית"}'),
  -- subjunctive (C2-2, "שפה דיפלומטית")
  ('c4ea9d2b-7e23-4eb3-8bd8-8b103520583c',
   '{"sentence":"The committee proposed that each country ___ its emissions by half. (cut)","correctAnswer":"cut","acceptedAnswers":["should cut"],"hint":"צורת בסיס אחרי propose that","rule":"propose / suggest / insist that + נושא + פועל בסיס (בלי s)"}'),
  ('712e01f9-aed9-4fbe-a91f-8589bbc2d5a9', '{"rule":"essential / vital / important that + נושא + be (לא is)"}'),
  ('95f6dda7-20cd-462c-a786-c4a6fa081a27', '{"rule":"If I were you: were לכל הגופים במצב דמיוני"}'),
  ('ac19ceb6-04de-4d55-9a33-3c974de01861', '{"rule":"recommend that + נושא + פועל בסיס: she drink, לא she drinks"}'),
  ('3532020f-73bf-40d1-bc97-0ea4f73d2adc', '{"rule":"It is vital that + נושא + be"}'),
  ('08f8c6ff-8a92-426d-af87-e1ae3ec09823', '{"rule":"insist that + נושא + פועל בסיס: he pay"}'),
  ('af8d676d-4663-4578-b056-7808c7fe93a6', '{"rule":"wish + were לכל הגופים: I wish I were"}'),
  -- gerunds-infinitives-meaning (C2-3, "דיוק במשמעות"); two already have rules
  ('f0654c8e-058f-4a3a-97e6-0eb3b876bb44', '{"hint":"זיכרון ממשהו שכבר עשיתי","rule":"remember + ing: זוכר שעשיתי. remember to: לא לשכוח לעשות"}'),
  ('9370a886-bb12-4901-93e1-7c5b8d62f032', '{"rule":"forget + ing: זיכרון ממשהו שקרה"}'),
  ('701836ec-af63-4727-bd83-5896a99cce3f', '{"rule":"regret + ing: מתחרט על משהו שכבר קרה"}'),
  ('cbc0bf23-dc92-417a-84ad-1ed2ee695118', '{"rule":"stop + ing: הפסיק את הפעולה עצמה. stop to: עצר כדי לעשות"}'),
  ('ea5da520-d512-45ac-9c65-dd70984e3b56', '{"rule":"go on + ing: המשיך באותה פעולה"}'),
  -- nominalisation (C2-4, "כתיבה אקדמית")
  ('f7cef43a-391f-4cb0-a6a2-4b05c96653d5', '{"rule":"expand → expansion"}'),
  ('8d04c9c7-e754-4bcd-b975-6af675390be9', '{"rule":"refuse → refusal"}'),
  ('676cd0aa-76cd-4c72-aea6-f971202b364a', '{"rule":"analyze → analysis"}'),
  ('e89b4509-06af-47b3-be88-676dce517821', '{"rule":"fail → failure"}'),
  ('4b8cdc72-27fd-46b1-8d64-9dcbe34d378a', '{"rule":"able → ability"}'),
  -- ellipsis-substitution (C2-5, "ספרות ותרגום")
  ('85e71fe8-539f-4ff5-ba5f-72af184c04c6', '{"rule":"one מחליף שם עצם ביחיד שכבר הוזכר (another one = עוד כוס)"}'),
  ('3ead79a6-be4b-4ca9-9b0e-547fe14adc71', '{"rule":"think / hope / believe + so מחליף משפט שלם"}'),
  ('d96cf358-3f8b-474b-999c-ece727fd3d96', '{"rule":"do מחליף את הפועל כדי לא לחזור עליו: than I do (= than I speak it)"}'),
  ('9bc58c5d-f372-4dd4-97bb-49d9770b3b24', '{"rule":"I hope not = אני מקווה שלא. לא I don''t hope so"}'),
  ('9ee088f4-0412-4d44-9d0d-87e2ab4609cc', '{"rule":"Neither + פועל העזר מהמשפט הקודם + נושא: haven''t → Neither have I"}'),
  -- hedging (C2-6, "עמדה זהירה")
  ('4285b3d9-07a3-4bf5-a512-181f87f21ea6',
   '{"sentence":"There ___ to be no simple answer to this question.","correctAnswer":"seems","acceptedAnswers":["appears"],"hint":"נראה ש..., בצורה זהירה","rule":"There seems / appears to be: ניסוח זהיר במקום There is"}'),
  ('02cf0f59-c234-474c-8c83-27662fd0de67', '{"acceptedAnswers":["indicates","implies"],"rule":"suggests / indicates במקום shows: טענה זהירה, לא קביעה"}'),
  ('eb6f1e9d-0f88-43e2-a2e3-f2c4eb338bac', '{"rule":"arguably = אפשר לטעון ש...: מרכך קביעה חזקה"}'),
  ('3ebaf504-6804-4c13-85ba-4d662932eb1a', '{"hint":"נוטים ל-","rule":"tend to + פועל: נוטים ל-, לא תמיד"}'),
  ('3b72e8db-db9a-4860-a1fb-376b4c23e82b', '{"hint":"סביר ש...","rule":"It is likely that: סביר ש..., במקום קביעה ודאית"}'),
  -- conditionals-without-if (C2-7, "טיעון כלכלי")
  ('df22c023-c9d7-4e42-8bf3-dca299455789', '{"rule":"Had + נושא + צורה שלישית = If + נושא + had (תנאי שלישי רשמי)"}'),
  ('0fddd398-55b2-40ef-861f-0f34a5f3a734', '{"rule":"Should + נושא + פועל בסיס = If + נושא + פועל (רשמי)"}'),
  ('2f447f1f-9b9c-41a1-a0cc-577c4286b8a7', '{"rule":"Were + נושא = If + נושא + were (תנאי שני רשמי)"}'),
  ('63fe28ad-23d8-4fd4-b00c-27e567e93700', '{"rule":"בהיפוך השלילה באה אחרי הנושא: Had we not booked"}'),
  ('65606f5c-45f3-4398-87d2-11b555dd5fd7', '{"hint":"בתנאי ש...","rule":"provided / providing that = בתנאי ש"}'),
  -- dependent-prepositions (C2-8, "משפט וחברה")
  ('88eaf63d-81a7-447e-b9f8-61eff1aff6fd', '{"rule":"depend on (או upon)"}'),
  ('bc7b2f8d-199f-43e1-b6fa-5e35d65055a7', '{"rule":"responsible for"}'),
  ('5ffcbda4-9a71-49ea-b284-b8679895e1a1', '{"rule":"a solution to (לא for)"}'),
  ('30bc806b-608d-424f-b197-3a7804b5e032', '{"rule":"succeed in + ing"}'),
  ('4c6236a8-482d-4298-8fbf-e6b7c8835067', '{"rule":"consist of"}'),
  -- discourse-markers (C2-9, "לשכנע קהל")
  ('0cebf698-bfc5-4f2e-8b61-9cc2110d34ac', '{"rule":"Moreover / Furthermore: מוסיף טיעון באותו כיוון"}'),
  ('4e7a71e7-7f29-480f-a2bc-8a63f9e0101d', '{"hint":"ניגוד מרוכך: עם זאת","rule":"That said, = עם זאת, אחרי טענה חיובית"}'),
  ('f34e60c7-b843-4999-bc08-85bb619a7724', '{"rule":"Nevertheless: למרות מה שנאמר קודם"}'),
  ('19dd7619-9b59-41b2-b29e-fad19885e9f8', '{"rule":"In short = בקיצור: מסכם את מה שנאמר"}'),
  ('341f7530-ca51-4331-a656-e16161760683', '{"rule":"For instance = לדוגמה"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Check: every grammar fill-in in the course without a rule (expect no rows).
select g.slug, count(*) as without_rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where e.type = 'fill_blank' and not (e.content ? 'rule')
group by g.slug order by g.slug;
