// Listening, set 6. Unit A2-10 ("חברים") is about describing friends, how
// they feel and what belongs to whom (possessive 's, emotions words), but
// its step played "A Message from School": a school office announcement to
// parents about a museum trip, with no friend, no feeling and no 's. This
// clip is two friends after a party, so feelings (worried, upset, relieved,
// embarrassed, proud) and possessives (Dana's jacket, Ben's sister, my
// brother's car) come up in every turn.
// A is a woman's voice and B a man's (lib/speech/dialogue.ts), so Noa is A.
// Original transcript; the dictation sentence appears in it word for word,
// and in no question (a question showing it would give the dictation away).
//
// Run: node scripts/generate-reading-listening.mjs ./content/listeningSet6.mjs 075_listening_a2_friends_feelings.sql

export const READING = [];

export const LISTENING = [
  {
    level: "A2",
    title_en: "After the Party",
    title_he: "אחרי המסיבה",
    transcript: `A: Hi Ben, it's Noa. Are you OK? You left the party early last night.
B: Hi Noa. I was a bit worried. My little sister called me. She was home alone and she was scared.
A: Oh no. Is she OK now?
B: Yes, she's fine. My parents came home at eleven, so I was relieved.
A: Good. By the way, I have your jacket. You left it on Dana's sofa.
B: That's not my jacket. It's my brother's. He's going to be upset!
A: Don't worry, I can bring it to your house tomorrow.
B: Thanks. And was Dana angry that I left?
A: No, she wasn't angry. She was proud of her cake. Everybody loved it.
B: I'm a bit embarrassed. I didn't say goodbye.
A: Send her a message. She's a good friend. She'll understand.`,
    mcq: [
      ["Why did Ben leave the party early?", ["He was tired", "His sister was home alone and scared", "He didn't like the music", "His parents called him"], 1],
      ["Whose jacket did Ben leave at the party?", ["His own jacket", "Dana's jacket", "His brother's jacket", "Noa's jacket"], 2],
      ["How did Dana feel at the party?", ["Angry", "Bored", "Proud of her cake", "Worried"], 2],
    ],
    dictation: "My parents came home at eleven, so I was relieved.",
  },
];
