-- "Small Talk with a Friend" is the conversation step of course unit A2-1,
-- whose grammar is the past simple and whose goal is telling what you did
-- yesterday and at the weekend. Its second mission asked for weekend plans
-- (future), which unit A2-6 already practises with "weekend-plans". Now the
-- friend asks about last weekend, so the conversation uses the unit's past.
update public.conversation_scenarios
set
  system_prompt = 'You are the user''s friend. Have a casual, warm conversation about their day, what they did last weekend, or a hobby they enjoy. Ask natural follow-up questions like a real friend would.',
  objectives = '[
    {"en": "Describe how your day went", "he": "לספר איך עבר היום"},
    {"en": "Tell what you did last weekend", "he": "לספר על סוף השבוע שעבר"},
    {"en": "Ask your friend a question back", "he": "לשאול את החבר שאלה בחזרה"}
  ]'::jsonb
where slug = 'small-talk';
