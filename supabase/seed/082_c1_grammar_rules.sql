-- 082_c1_grammar_rules
-- The eleven C1 course grammar steps: third-conditional, inversion,
-- cleft-sentences, advanced-modals-past, participle-clauses,
-- concession-although-despite, would-rather-had-better, passive-reporting,
-- future-in-the-past, advanced-relative-clauses, cause-and-result-linkers.
-- - Four fill-ins were the same sentence as a word order in their set ("If I
--   had studied harder, I would have passed the exam", "Never have I seen
--   such a sunset", "It was John who broke the window", "You should have
--   called me"). Each becomes a sentence about its unit's theme, with its
--   own accepted answers.
-- - Eleven hints spelled out the answer's slot ("It + ___ + reported that",
--   "Owing + ___ + שם עצם"); they now name the meaning instead.
-- - None of the 63 fill-ins had a rule. Every fill-in gets one ("למה: ...").
-- Updates in place by id (learners' answers stay); safe to re-run.

with fix(id, patch) as (values
  -- third-conditional (C1-1, "מה היה קורה אילו")
  ('76c10051-51aa-48f6-8d71-cc743c6e0eec',
   '{"sentence":"If the company had admitted its mistake, people ___ have trusted it again.","correctAnswer":"would","acceptedAnswers":["might","could"],"hint":"תוצאה במשפט תנאי שלישי","rule":"תנאי שלישי: if + had + צורה שלישית, would have + צורה שלישית"}'),
  ('545efd62-bf87-4334-8491-5b58b1b94a26', '{"hint":"תנאי שלישי, אחרי wouldn''t","rule":"wouldn''t have + צורה שלישית: תוצאה שלא קרתה"}'),
  ('7e508b1c-0af0-49d9-a579-b5ec41a3711d', '{"rule":"בתוצאה של תנאי שלישי: would have + צורה שלישית"}'),
  ('a67c00ed-4f33-42cb-bb1e-087efca38147', '{"rule":"would have + צורה שלישית: מה שהיה קורה ולא קרה"}'),
  ('75ddfe7a-bc09-4caf-aae4-5d97f09e7f5b', '{"rule":"בצד של if בתנאי שלישי: had + צורה שלישית"}'),
  ('7f68da0b-99a5-43c6-aa64-1254fd9f9c6f', '{"rule":"סביל בעבר מושלם: had been + צורה שלישית (had been invited)"}'),
  ('11334044-6310-42f9-a6bc-f67396a58012', '{"rule":"אחרי wouldn''t have: צורה שלישית. miss → missed"}'),
  -- inversion (C1-2, "סגנון רשמי")
  ('4952063a-d325-4530-80fc-e6f3c91cc0a7',
   '{"sentence":"Never ___ the government faced such strong criticism.","correctAnswer":"has","acceptedAnswers":["had"],"hint":"היפוך אחרי Never, בהווה מושלם","rule":"אחרי Never בתחילת משפט: פועל עזר לפני הנושא (Never has the government...)"}'),
  ('51b17406-550a-43f0-a939-7945549ec90b', '{"rule":"אחרי Rarely: does / did לפני הנושא, כמו בשאלה"}'),
  ('ba09f157-e82a-4881-91d4-885ee69ded94', '{"rule":"Not only + did + נושא + פועל בסיס, but ... also"}'),
  ('19a27c15-6467-4876-b664-aaf4e2bd1100', '{"rule":"אחרי Seldom בהווה: do / does לפני הנושא"}'),
  ('31ac61c3-3a69-4d53-86d0-7f25f72bcb19', '{"rule":"Hardly had + נושא + צורה שלישית ... when: ברגע ש..."}'),
  ('c506873d-4637-4645-8a44-4d413807db84', '{"rule":"Under no circumstances + should / must + נושא: איסור מוחלט"}'),
  ('cddcea2a-19ef-4ae1-8e37-fd9af620126f', '{"rule":"Only then + did + נושא + פועל בסיס"}'),
  -- cleft-sentences (C1-3, "להדגיש את העיקר")
  ('dd72a48d-bc95-4de6-aa86-cd0c5f01b40d',
   '{"sentence":"It was a short video ___ made the brand famous.","correctAnswer":"that","acceptedAnswers":["which"],"hint":"משפט הדגשה מסוג it, על דבר","rule":"It was + הדבר המודגש + that: It was a short video that..."}'),
  ('377110a8-ce8d-44cd-913a-7f52abeb4274', '{"rule":"What + נושא + פועל + is: מה שאני צריך הוא..."}'),
  ('ef0c9b9a-f530-4e41-a521-75aa1e86b6c6', '{"rule":"It was + זמן + that: מדגישים מתי (בעבר: was)"}'),
  ('79c49cf2-eb30-4c38-a59d-8380036d3321', '{"rule":"It was + אדם + who (או that)"}'),
  ('1f7e6697-bf6c-4ae8-9050-e45ded547922', '{"rule":"What I love ... is: החלק עם What הוא הנושא, ואחריו is"}'),
  ('1a4c2ce0-52b7-4eac-90a4-8ca605db516e', '{"rule":"It was + הדבר המודגש + that, כשהסיפור בעבר"}'),
  ('7183c63d-973d-4ed4-bba5-9224beed016e', '{"rule":"All I want is...: כל מה שאני רוצה הוא..."}'),
  -- advanced-modals-past (C1-4, "משוב בעבודה")
  ('ba8a862b-90fc-430d-b396-b22481202fae',
   '{"sentence":"The report ___ have been sent to the client yesterday. Now they are upset.","correctAnswer":"should","acceptedAnswers":["ought to"],"hint":"ביקורת על משהו שלא נעשה בעבר","rule":"should have + צורה שלישית: היה צריך, ולא קרה"}'),
  ('4bc611a1-363d-4abb-9084-ba38e0dbd580', '{"rule":"needn''t have + צורה שלישית: עשינו, ולא היה צורך"}'),
  ('73759a13-2475-4a1a-8fdb-bf90aa13f505', '{"rule":"could have + צורה שלישית: היה אפשרי, ולא עשינו"}'),
  ('3f689704-ade0-42e6-a193-18e9329b4fc9', '{"rule":"should have + צורה שלישית: ביקורת על העבר"}'),
  ('c6cd3d09-234b-4d2a-9bda-89852266e066', '{"rule":"can''t have + צורה שלישית: בטוחים שזה לא קרה"}'),
  ('0023496a-e06f-42ad-bc8f-c1f6694f5c33', '{"rule":"needn''t have + צורה שלישית: היה מיותר"}'),
  ('254ba49c-0dcb-4a6a-8b8d-04680e2a425e', '{"rule":"could have + צורה שלישית: אפשרות שלא התממשה"}'),
  -- participle-clauses (C1-5, "מדע וטכנולוגיה")
  ('228fad02-1404-45f0-8ee3-81fdda2f3287', '{"rule":"Having + צורה שלישית: פעולה שהסתיימה לפני הפעולה הראשית"}'),
  ('0c00b545-e1b6-4d0d-bbb9-8eacf6f0aafe', '{"rule":"צורה שלישית בתחילת משפט = משמעות סבילה (Built = which was built)"}'),
  ('1afe510b-f65f-4f18-ad00-4b6a91c293d7', '{"rule":"Not + ing בתחילת משפט: מסביר סיבה (כי הוא לא ידע)"}'),
  ('f53a4e8c-74c2-4bf7-9704-dcab3ec501a8', '{"rule":"ing אחרי שם עצם מקצר את who + פועל"}'),
  ('f680317b-259a-44d7-a484-3a53f3cad7ec', '{"rule":"צורה שלישית בתחילת משפט = סביל: הצוות קיבל עידוד מהתוצאות"}'),
  -- concession-although-despite (C1-6, "שני צדדים")
  ('2ccaf261-f5da-4fac-94dc-f2bc751b002b', '{"rule":"Despite / In spite of + שם עצם (לא משפט שלם)"}'),
  ('a02d1ad0-1299-46e5-8a4e-ee01b0277c40', '{"rule":"Although / Even though + משפט שלם (נושא + פועל)"}'),
  ('a9f3464b-7e3f-49e2-89e1-7ec2e7a3265d', '{"hint":"איזו מילה חסרה אחרי in spite?","rule":"in spite of + ing או שם עצם"}'),
  ('796a839b-5562-4b59-8606-dd0826a5d705', '{"rule":"However בתחילת משפט חדש, עם פסיק: מנגיד לקודם"}'),
  ('9ebc74ec-c564-4631-a770-8dc215d0297b', '{"hint":"מה בא אחרי despite the fact?","rule":"despite the fact that + משפט שלם"}'),
  -- would-rather-had-better (C1-7, "לייעץ ולבחור")
  ('b21241bb-7c7f-4ec3-94a7-ea101b27046c', '{"rule":"would rather + פועל בסיס, בלי to"}'),
  ('5684f228-ca82-44b8-b8b9-821eab4171f6', '{"hint":"עצה חזקה","rule":"had better (''d better) + פועל בסיס: עדיף ש..."}'),
  ('b0173847-b042-4f54-bfbc-8a4865e3984f', '{"rule":"would rather + מישהו אחר + עבר פשוט: I''d rather you didn''t"}'),
  ('b3f59ad2-4f7b-44e7-b6b5-da294bf7bbc5', '{"rule":"שלילה: had better not + פועל בסיס"}'),
  ('e828c5ea-366d-489c-801d-804d628c7686', '{"rule":"Would you rather A or B?: בחירה בין שתיים"}'),
  -- passive-reporting (C1-8, "מחקר וממצאים")
  ('644a0be0-8149-4654-8e6f-4680b728e062', '{"hint":"מדווחים ש..., בהווה","rule":"It is reported / said / believed that + משפט"}'),
  ('19ac049a-62b8-4888-9ae8-bc114caf9abc', '{"rule":"is believed + to have been + צורה שלישית: מאמינים שזה נעשה בעבר"}'),
  ('2c9d4c8c-9f12-4c70-8c40-d78e7a18bffc', '{"hint":"אומרים עליה ש...","rule":"נושא + is said + to + פועל בסיס"}'),
  ('26c8ad9e-a42d-4e52-a9a6-4bd99435e5e0', '{"hint":"מצפים ש..., בהווה","rule":"It is expected that + משפט"}'),
  ('b090d7da-d64e-44c4-85c1-e3ddd73cb0f2', '{"hint":"משהו שכבר קרה, אחרי is thought","rule":"is thought + to have + צורה שלישית: חושבים שזה כבר קרה"}'),
  -- future-in-the-past (C1-9, "תוכניות שהשתנו")
  ('994e0061-3c43-4849-b2eb-4c518c8810e1', '{"rule":"was / were going to: תוכנית בעבר שלא יצאה לפועל"}'),
  ('9b00a9c9-d811-4a46-aa31-338d774beb57', '{"rule":"will בעבר הופך ל-would: she promised she would"}'),
  ('9fc2cd3a-b8f6-4bfa-8682-d3252f5b4319', '{"rule":"was / were about to + פועל: עמד לקרות באותו רגע"}'),
  ('916a19d0-76d1-43d7-a1b1-010f86c271f7', '{"hint":"תוכנית שלא יצאה לפועל","rule":"were going to + פועל בסיס"}'),
  ('8cbfd372-72ea-4c9f-b7c8-bbdf0a9e290e', '{"hint":"מה שקרה בסוף, מנקודת מבט של העבר","rule":"was to + פועל: מה שהיה עתיד לקרות (was to become)"}'),
  -- advanced-relative-clauses (C1-10, "מקומות ותרבות")
  ('1c1bf703-2653-44da-a8ce-a883e11c5f41', '{"rule":"send to someone, לכן to whom: מילת היחס עוברת לפני whom"}'),
  ('8fbfac56-37a2-4a80-bfc3-c2d5e211ec5d', '{"rule":"whose + שם עצם: שה... שלו"}'),
  ('d5451990-9e98-4059-ae02-321e56f905e2', '{"rule":"אחרי מילת יחס לדברים ולמקומות: which (in which), לא that"}'),
  ('f2e312bb-9ce0-40b6-a7fb-8e8f98e28de4', '{"rule":"most / some / all of + whom לאנשים, of which לדברים"}'),
  ('ea88d25a-4394-4362-b049-fd85b1482e7e', '{"rule":"מילת יחס + which לדברים: for which"}'),
  -- cause-and-result-linkers (C1-11, "סיבה ותוצאה")
  ('96a1719f-4b8a-4688-b5cc-65b181209aca', '{"hint":"בגלל, לפני שם עצם","rule":"due to / owing to + שם עצם: בגלל"}'),
  ('451b27e2-2faf-4ff8-bdd2-f6f22f97d49b', '{"rule":"Since / As + משפט שלם: מאחר ש..."}'),
  ('7e2b7dab-4aa4-4f82-afb7-c4d595cd3183', '{"rule":"Consequently / As a result בתחילת משפט חדש, עם פסיק"}'),
  ('31358ba2-ce90-47d7-8fda-633d8f11ae4f', '{"hint":"בגלל, לפני שם עצם","rule":"owing to + שם עצם"}'),
  ('3c781d5d-9aa8-4697-8e6a-2ea1ef975666', '{"rule":"so באמצע משפט, אחרי פסיק: לכן"}')
)
update public.exercises e
set content = e.content || fix.patch::jsonb
from fix
where e.id = fix.id::uuid and e.type = 'fill_blank';

-- Check: fill-ins per topic, and how many have a rule (all of them).
select g.slug, count(*) as fill_ins, count(*) filter (where e.content ? 'rule') as with_rule
from public.exercises e join public.grammar_topics g on g.id = e.grammar_topic_id
where g.slug in ('third-conditional', 'inversion', 'cleft-sentences', 'advanced-modals-past', 'participle-clauses',
  'concession-although-despite', 'would-rather-had-better', 'passive-reporting', 'future-in-the-past',
  'advanced-relative-clauses', 'cause-and-result-linkers')
  and e.type = 'fill_blank'
group by g.slug order by g.slug;
