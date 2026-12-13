// Listening, set 8. Two B2 course units played connected-speech slang clips
// that do not practise their grammar: B2-5 ("להסיק מסקנות", modals of
// deduction) had "Weekend Plans, Kind Of" and B2-6 ("לספר סיפור", past
// perfect) had "Running Late". Each had two questions about slang, no
// dictation, and not one must / might / can't have or had + participle.
// Both stay in the connected-speech library; these two clips replace them
// in the course.
// A is a woman's voice and B a man's (lib/speech/dialogue.ts).
// Original transcripts; each dictation sentence appears in its transcript
// word for word, and in no question.
//
// Run: node scripts/generate-reading-listening.mjs ./content/listeningSet8.mjs 080_listening_b2_deduction_and_story.sql

export const READING = [];

export const LISTENING = [
  {
    level: "B2",
    title_en: "Who Left the Door Open?",
    title_he: "מי השאיר את הדלת פתוחה?",
    transcript: `A: Ron, come and look at this. The back door of the office is open, and the alarm didn't go off.
B: That's strange. Someone must have switched the alarm off. Only three of us know the code.
A: Well, it can't have been Dana. She's been abroad all week.
B: True. And it can't have been me, because I left at five and you were still here.
A: So it must have been Avi. He always stays late on Thursdays.
B: Maybe, but look at the floor. There's mud everywhere, and it hasn't rained since Monday.
A: Then the mud might be from the garden. Avi could have gone outside to water the plants.
B: That might explain the mud, but not the open door. He's usually very careful.
A: Let's not guess. The cameras must have recorded everything. I'll ask the security company to send us the video.
B: Good idea. And until then, let's change the alarm code.`,
    mcq: [
      ["Why can't Dana have opened the door?", ["She doesn't know the code", "She has been abroad all week", "She left at five", "She was with Ron"], 1],
      ["What does Ron notice on the floor?", ["Water", "Broken glass", "Mud", "Footprints of an animal"], 2],
      ["What do they decide to do?", ["Call the police", "Ask Avi directly", "Ask for the camera video and change the code", "Close the office for a day"], 2],
    ],
    dictation: "Someone must have switched the alarm off.",
  },
  {
    level: "B2",
    title_en: "The Night I Missed My Flight",
    title_he: "הלילה שבו פספסתי את הטיסה",
    transcript: `A: Let me tell you about the worst night of my trip to Rome. I had planned everything carefully. I had packed the night before, I had checked in online, and I had set two alarms.
B: So what went wrong?
A: When I woke up, the room was completely dark and silent. There had been a power cut during the night, and my phone hadn't charged, so neither alarm had gone off.
B: Oh no. What time was it?
A: It was already seven, and my flight was at eight. By the time I got to the airport, the gate had closed and the plane had left without me.
B: That's terrible. What did you do?
A: I sat down and laughed, because I'd never missed a flight before. Then I found a seat on an evening flight. It cost me a lot, but I had learned something.
B: Which was?
A: Always keep a real alarm clock in your bag.`,
    mcq: [
      ["Why didn't the alarms go off?", ["She forgot to set them", "There had been a power cut and the phone hadn't charged", "She had turned them off in her sleep", "The phone was broken"], 1],
      ["What had happened by the time she got to the airport?", ["The flight was delayed", "The gate had closed and the plane had left", "She had lost her passport", "The airport had closed"], 1],
      ["What did she learn?", ["Check in online", "Book evening flights", "Keep a real alarm clock in your bag", "Pack the night before"], 2],
    ],
    dictation: "I had packed the night before, I had checked in online, and I had set two alarms.",
  },
];
