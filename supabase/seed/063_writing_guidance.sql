-- Writing prompts at A1/A2 showed only an English task over an empty box.
-- `guide_he` says the task in plain Hebrew; `starters` are sentence openings
-- the learner can tap to drop into the box. Both are optional: the writing
-- page shows them only when they are set, so higher levels stay as they are.
alter table public.writing_prompts add column if not exists guide_he text;
alter table public.writing_prompts add column if not exists starters text[];

update public.writing_prompts as w set guide_he = v.guide_he, starters = v.starters
from (values
  -- A1
  ('669bd51a-db9f-4021-9363-e3c59424156a'::uuid, 'כתבו 3–4 משפטים קצרים: איך קוראים לכם, מאיפה אתם ומה אתם אוהבים.', array['My name is', 'I am from', 'I like']),
  ('194631a4-64f9-4bad-96dd-5d5282b27cfc'::uuid, 'תארו את החדר שלכם ב-3–5 משפטים: מה יש בו ובאיזה צבע הוא.', array['In my room there is', 'My room is', 'I have a']),
  ('607e7b70-f0e9-4724-af68-5bf4c6879e12'::uuid, 'כתבו 3–5 משפטים על אוכל שאתם אוהבים ועל אוכל שאתם פחות אוהבים.', array['I like', 'I don''t like', 'My favorite food is']),
  ('c826c1c3-ee8d-4b77-8151-eee89fe2a791'::uuid, 'כתבו 3–5 משפטים על המשפחה: מי נמצא בה ומה כל אחד אוהב לעשות.', array['In my family there are', 'My mother likes', 'We like to']),
  ('0f05ab9e-4b1e-40fc-b6fa-a6e48eb18154'::uuid, 'כתבו 3–5 משפטים על חיה שאתם אוהבים: איך היא נראית ולמה אתם אוהבים אותה.', array['My favorite animal is', 'It is', 'I like it because']),
  ('7d293775-cfe4-4f90-adeb-c8258968bda8'::uuid, 'כתבו 3–4 משפטים: איך מזג האוויר היום ומה בא לכם לעשות.', array['Today it is', 'The weather is', 'I want to']),
  ('c8a254c6-2ce6-4909-bacc-5952aaa3f936'::uuid, 'תארו את הרחוב או השכונה ב-3–5 משפטים: מה יש שם, והאם שקט או הומה.', array['I live on', 'There is a', 'My street is']),
  ('e4e29690-1167-4402-9df3-a3275e3c4deb'::uuid, 'כתבו 3–5 משפטים על יום ההולדת: מתי הוא ואיך אתם אוהבים לחגוג.', array['My birthday is in', 'I like to', 'On my birthday']),
  -- A2
  ('f6d87799-d352-4f3a-8d4b-e28537860ea9'::uuid, 'תארו יום רגיל: מתי אתם קמים ומה אתם עושים במהלך היום. כתבו בהווה.', array['I wake up at', 'In the morning I', 'After that I']),
  ('a7251048-ffb4-455b-9bf7-bbd63976e104'::uuid, 'כתבו הודעה קצרה שמזמינה חבר או חברה ליום ההולדת: מתי, איפה ומה תעשו.', array['Hi! Do you want to come to', 'The party is on', 'We will']),
  ('352f1f83-d537-453f-b8e8-e00bbb1474f6'::uuid, 'כתבו מה עשיתם בסוף השבוע שעבר. השתמשו לפחות בארבעה פעלים בעבר, למשל went, ate, saw.', array['Last weekend I', 'On Saturday I', 'Then we']),
  ('8a50029f-f438-423b-9a69-61e2caf6667a'::uuid, 'כתבו על טיול שאתם רוצים לעשות: לאן, עם מי ומה תעשו שם.', array['I want to go to', 'I will go with', 'We are going to']),
  ('dc881f7d-4d5b-4a92-9acb-c90794adcf9b'::uuid, 'הסבירו איך מכינים מנה פשוטה. השתמשו במילים first, then, after that ו-finally.', array['First,', 'Then', 'Finally,']),
  ('f7a9b470-c0c1-4331-a2a9-81e769c416d3'::uuid, 'תארו חבר או חברה טובים: איך הכרתם, מה מיוחד בהם ומה אתם עושים יחד.', array['My good friend is', 'We met', 'We like to']),
  ('df3458db-6550-4ada-bca8-6a49e404f888'::uuid, 'כתבו הודעה קצרה למורה או למנהל: הסבירו שתאחרו מחר ולמה.', array['Hi,', 'I''m sorry, but', 'because']),
  ('2da38a67-04e9-48e1-af7e-07df6c172000'::uuid, 'כתבו על משהו שקניתם לאחרונה: איפה קניתם, כמה זה עלה והאם אתם מרוצים.', array['Last week I bought', 'It cost', 'I am happy with it because'])
) as v(id, guide_he, starters)
where w.id = v.id;

-- Check: 16 rows at A1/A2 with guidance.
select cefr_level, count(*) filter (where guide_he is not null) as guided, count(*) as total
from public.writing_prompts where status = 'published' group by cefr_level order by cefr_level;
