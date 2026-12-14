// The 13 practices (CONTENT_PART2, "Practices"). Field IDs are the keys under which answers are saved.
// Edit texts freely; keep the field IDs stable, because saved sessions use them.
import type { PracticeDef, PracticeId, StepDef } from './content.types';

const aims = (prefix: string, who: 'them' | 'you'): StepDef['fields'] =>
  (who === 'them'
    ? ['their pain is real and understandable', 'this moment of suffering is temporary and will pass', 'you want to help and support them', "pain is part of being human; everyone feels it"]
    : ['your pain is real and understandable', 'this moment will pass', 'you want to help and support yourself', 'pain is part of being human']
  ).map((label, i) => ({ id: `${prefix}.${'abcd'[i]}`, kind: 'text' as const, label }));

const readAloud = (id: string, title: string, body?: string): StepDef => ({
  id, title, body, fields: [{ id, kind: 'tick', label: 'Done' }],
});

export const practices: PracticeDef[] = [
  {
    id: 'P1', name: 'Letter to someone else, then to myself', sourceTag: '[S01]',
    intro: 'A 16-day letter practice from a trial with people high in shame. You start by writing to someone else who is struggling, then turn the same kindness towards yourself, and read each letter aloud warmly.',
    length: ['20–30 minutes a session; a run of 16 sessions, one a day.'],
    before: ['About 30 minutes, and a private place where you can read aloud. Paper or the app, whichever you prefer for writing.'],
    notice: 'How reading aloud feels compared with writing. Whether the self-critical voice gets quieter, louder, or just different.',
    tags: ['writing', 'self-compassion'],
    footer: 'In the trial, people wrote about 8 of the 14 letters on average, and more letters did not mean more change [S01]. Missing days is normal.',
    parts: [
      { id: 'd1', title: 'Day 1', steps: [
        { id: 'P1.d1.1', title: 'Three flows of compassion.', body: "Compassion can flow in three directions: towards others, from others to you, and from you towards yourself [S01, S02]. Most people find the first one easiest. This practice uses that: you write to someone else first, then use the same voice for yourself. Self-compassion, in Neff's sense, has three parts: kindness instead of harsh judgment, noticing the pain without drowning in it, and remembering that pain is part of being human, not a sign that you're uniquely flawed [S01].", fields: [] },
        { id: 'P1.d1.2', title: 'Pros and cons.', body: 'List up to 10 reasons for being kinder to yourself, and up to 10 reasons against.', special: 'p1pros',
          fields: [
            { id: 'P1.d1.2.pros', kind: 'list', label: 'Reasons for' },
            { id: 'P1.d1.2.cons', kind: 'list', label: 'Reasons against', hint: 'Reasons against are welcome; "it feels self-indulgent" is a common one.' },
          ] },
        { id: 'P1.d1.3', title: 'Picture someone.', body: 'Picture someone you care about who is struggling with low mood and shame. Notice what compassion for them feels like in your body. Write a few words about it.', fields: [{ id: 'P1.d1.3', kind: 'text' }] },
        { id: 'P1.d1.4', title: 'Four aims.', body: 'Write 2–3 sentences for each:', fields: aims('P1.d1.4', 'them') },
        { id: 'P1.d1.5', title: 'Write the letter.', body: 'Write them a letter in your own words. Use the sentences above if they help.', fields: [{ id: 'P1.d1.5', kind: 'text' }] },
        readAloud('P1.d1.6', 'Read it aloud.', 'Read the letter to yourself aloud, in a warm, caring and gentle tone of voice [S01]. Tick when done.'),
      ] },
      { id: 'd2', title: 'Day 2', steps: [
        { id: 'P1.d2.1', title: 'Briefly, for them again.', body: 'Picture the same person. Write a short letter to them.',
          fields: [{ id: 'P1.d2.1', kind: 'text' }, { id: 'P1.d2.1b', kind: 'tick', label: 'Read it aloud warmly.' }] },
        { id: 'P1.d2.2', title: 'Now you.', body: 'Think of the moment you were laughed at, or another thing you feel ashamed or self-critical about `[AI idea: the moment]`. Notice the self-judging thoughts and the body sensations. Write them down briefly.', fields: [{ id: 'P1.d2.2', kind: 'text' }] },
        { id: 'P1.d2.3', title: 'Turn towards kindness.', body: "Gently turn your attention away from judging and towards kindness to yourself. You don't need to agree with anything yet.", fields: [] },
        { id: 'P1.d2.4', title: 'Four aims, for you.', body: 'Write 2–3 sentences for each:', fields: aims('P1.d2.4', 'you') },
        { id: 'P1.d2.5', title: 'Write your letter.', body: 'A free letter to yourself.', fields: [{ id: 'P1.d2.5', kind: 'text' }] },
        readAloud('P1.d2.6', 'Read it aloud,', 'warmly and gently.'),
      ] },
      { id: 'd3', title: 'Days 3–16', steps: [
        { id: 'P1.d3.0', title: 'Letter to someone else first?', fields: [{ id: 'P1.d3.0', kind: 'choice', options: ['Yes', 'Not today'], optional: true }] },
        { id: 'P1.d3.0a', title: 'Briefly, for them again.', body: 'Picture the same person. Write a short letter to them.', showIf: { field: 'P1.d3.0', equals: 'Yes' },
          fields: [{ id: 'P1.d2.1', kind: 'text' }, { id: 'P1.d2.1b', kind: 'tick', label: 'Read it aloud warmly.' }] },
        { id: 'P1.d3.1', title: 'Your letter.', body: "Write today's letter to yourself, with the four aims in mind: the pain is real, it will pass, you want to support yourself, it is part of being human.", fields: [{ id: 'P1.d3.1', kind: 'text' }] },
        readAloud('P1.d3.2', 'Read it aloud,', 'warmly and gently.'),
        { id: 'P1.d3.3', title: 'One line for tomorrow.', body: 'Anything you want to remember.', fields: [{ id: 'P1.d3.3', kind: 'line', optional: true }] },
      ] },
    ],
  },
  {
    id: 'P2', name: 'Short self-compassion letter', sourceTag: '[S02]',
    intro: 'A short daily letter to yourself, from an online trial where it helped social anxiety as much as a thought record.',
    length: ['5–15 minutes.'], before: ["A few quiet minutes. That's all."],
    notice: 'Whether kindness to yourself feels possible today, or forced. Both are worth noting.',
    tags: ['writing', 'self-compassion'],
    footer: 'The trial used it daily for 14 days, with no practice between sessions [S02].',
    parts: [{ id: 'main', steps: [
      { id: 'P2.s1', title: 'Recall.', body: 'Recall a recent social moment that hurt or made you anxious. One line about it.', fields: [{ id: 'P2.s1', kind: 'line', hint: "It can be the session's moment, or another." }] },
      { id: 'P2.s2', title: 'Write.', body: 'Write yourself a letter that shows kindness, understanding and validation of what you felt.', timer: { minutes: 15, countUp: true },
        fields: [{ id: 'P2.s2', kind: 'text', hint: 'Write as you would to a friend who told you the same story.', below: 'Stop between 5 and 15 minutes.' }] },
    ] }],
  },
  {
    id: 'P3', name: 'Thought record', sourceTag: '[S02, S03]',
    intro: 'A five-step form for testing a painful thought against the evidence. In the trial it helped as much as the short letter.',
    length: ['5–15 minutes.'], before: ['A few quiet minutes.'],
    notice: "Which thought was hardest to find evidence against. The alternative doesn't need to feel true yet.",
    tags: ['writing', 'thinking'],
    parts: [{ id: 'main', steps: [
      { id: 'P3.s1', title: 'The situation.', body: 'Where, who, what was said.', fields: [{ id: 'P3.s1', kind: 'text' }] },
      { id: 'P3.s2', title: 'Automatic thoughts.', body: 'What went through your mind? For example: "they think I\'m a fool".', fields: [{ id: 'P3.s2', kind: 'list' }] },
      { id: 'P3.s2b', title: 'Which thought will you test?', body: 'One of the thoughts above.', fields: [{ id: 'P3.s2b', kind: 'choice', optionsFrom: 'P3.s2' }] },
      { id: 'P3.s3', title: 'Evidence for the thought.', fields: [{ id: 'P3.s3', kind: 'list' }] },
      { id: 'P3.s4', title: 'Evidence against it.', body: 'For example: "they\'ve talked with me warmly before".', fields: [{ id: 'P3.s4', kind: 'list', hint: 'What would a friend point out? What does the event say about the people who did it [S40]?' }] },
      { id: 'P3.s5', title: 'An alternative view.', body: 'For example: "an awkward moment doesn\'t make me a fool".', fields: [{ id: 'P3.s5', kind: 'text' }] },
    ] }],
  },
  {
    id: 'P4', name: 'Write, listen, advise', sourceTag: '[S05]', label: 'registered',
    intro: 'Write about a problem, listen to a 10-minute recording, then write advice to yourself. It comes from a trial registration, which is a plan, not a finding.',
    length: ['About 25 minutes.'],
    before: ['Headphones, and your own recording of one of the two scripts below (Recordings in More). Without a recording, the app shows the script to read slowly to yourself.'],
    notice: "Whether the advice you write after the recording differs from what you'd have written before it.",
    tags: ['writing', 'listening'],
    followUpNote: 'Follow-up: in 7 days, Sting and Steadiness again.',
    parts: [{ id: 'main', steps: [
      { id: 'P4.s1', title: 'Write about it.', body: 'Write about a problem that left you feeling humiliated, a failure, or rejected.', fields: [{ id: 'P4.s1', kind: 'text' }] },
      { id: 'P4.s1b', title: 'Which recording today?', fields: [{ id: 'P4.s1b', kind: 'choice', options: ['Compassion', 'Relaxed breathing'], below: 'The trial compared a compassion recording with a relaxed-breathing one before the same writing. Swapping between sessions gives you the same comparison `[AI idea]`.' }] },
      { id: 'P4.s2', title: 'Listen.', body: 'Play the recording. Eyes open or closed.', special: 'p4audio', fields: [] },
      { id: 'P4.s3', title: 'Advise.', body: 'Write the advice you would give yourself about it.', fields: [{ id: 'P4.s3', kind: 'text' }] },
    ] }],
  },
  {
    id: 'P5', name: 'One-sitting plan', sourceTag: '[S04]',
    intro: 'One structured sitting of about 27 minutes, based on a single-session study in which confidence in the moment rose. You do it once.',
    length: ['About 27 minutes, once. It can be repeated if you want.'], before: ['About half an hour without interruptions.'],
    notice: "Which of the three strategies you'd actually use.",
    tags: ['plan', 'thinking'],
    followUpNote: "Follow-up: in 7 days, Sting and Steadiness again. Whether the effect lasts wasn't measured in the study [S04] `[AI idea]`.",
    parts: [{ id: 'main', steps: [
      { id: 'P5.p1', title: "You're not unusual.", body: 'Anxiety in social situations is common and understandable. In one study of students, 65% thought "I should not be this stressed out", and over a third expected classmates to laugh at them [S04]. Feeling like this says nothing unusual about you.', fields: [] },
      { id: 'P5.p2', title: "A little helps, a lot doesn't.", body: "Some arousal helps you perform: it sharpens attention. Too much gets in the way. The goal isn't zero; it's the middle of the curve [S04].", special: 'p5curve', fields: [] },
      { id: 'P5.p3', title: 'Your hardest situation.', body: 'Choose the social situation you find hardest. Write:', fields: [
        { id: 'P5.p3.a', kind: 'text', label: 'what you feel in it' },
        { id: 'P5.p3.b', kind: 'text', label: 'what you think in it' },
        { id: 'P5.p3.c', kind: 'text', label: 'what you do' },
      ] },
      { id: 'P5.p4', title: 'Three strategies [S04]:', fields: [], body:
        "1. **Notice and trust.** Notice the body's response as anxiety, and trust that it will drop.\n2. **Read it differently.** Change how you read the situation: \"they're laughing at me\" might be \"they're laughing at the joke\".\n3. **Be kind to yourself,** as you would to a friend in the same spot." },
      { id: 'P5.p5', title: 'How others might use them.', fields: [], body:
        "The study showed short quotes from other students. These are invented examples `[AI idea]`, not quotes:\n- *Notice and trust:* \"My face went hot. I told myself, this is the heat, it peaks and goes. By the next slide it had.\"\n- *Read it differently:* \"I thought the laugh was about me. Later I realised half the table hadn't even heard me.\"\n- *Be kind:* \"I said to myself what I'd say to my sister: that was a rough minute, not a rough you.\"" },
      { id: 'P5.p6', title: 'Coach a friend.', body: 'Imagine a friend texts you after a moment like yours. Write your reply, using any of the three strategies.', fields: [{ id: 'P5.p6', kind: 'text' }] },
      { id: 'P5.p7', title: 'Your plan:', special: 'calendar', fields: [
        { id: 'P5.p7.a', kind: 'text', label: 'how such moments make me feel' },
        { id: 'P5.p7.b', kind: 'text', label: 'what I tend to think' },
        { id: 'P5.p7.c', kind: 'text', label: 'what I tend to do' },
        { id: 'P5.p7.d', kind: 'text', label: 'what I will do next time' },
      ], note: 'Add a reminder to my calendar' },
    ] }],
  },
  {
    id: 'P6', name: 'Imagery rescripting of an old memory', sourceTag: '[S40]', label: 'untestedSelfHelp',
    intro: 'For an old memory that still comes back as a picture. You find the picture, the memory and the one-sentence belief it carries, then test the belief, then go back into the memory with your adult self present. The paper describes a therapist-led session; using it on yourself is untested.',
    length: ['Part A, preparation: 30–45 minutes.', 'Part B, rescripting: about 45 minutes, eyes closed.', 'Part C, follow-up, 7 days later: 2 minutes.'],
    before: [
      'Part A: About 45 minutes, and a private place.',
      'Part B: About 45 minutes in a quiet room, where no one will come in.',
      'Part B: Somewhere to sit or lie comfortably.',
      'Part B: Headphones if you use recordings.',
      'Part B: The phone set to Do Not Disturb.',
      "Part B: You'll have your eyes closed for most of it.",
    ],
    cardNotes: [
      'Which memory: the paper starts with the most distressing one. For self-use, start with a middling one `[AI idea]`.',
      'About hitting back: imagining hitting back is allowed but was not needed in the paper; it stays in the imagination [S40].',
    ],
    notice: "Any shift in how the old scene feels, not only what you think about it. The paper's authors observed that working in the image brings emotional change, not only intellectual change [S40].",
    tags: ['old memory', 'imagery'],
    parts: [
      { id: 'A', title: 'Part A: Preparation', endLine: 'Rescripting is prepared. You can do Part B now or on another day.', steps: [
        { id: 'P6.a1', title: 'Find the picture.', body: "Notice a picture of yourself that pops up when you're anxious with people. Close your eyes, bring it up, then open them and describe it.", fields: [{ id: 'P6.a1', kind: 'text' }] },
        { id: 'P6.a2.1', title: 'What it says.', body: 'What is the worst part of this picture, and what does it say about you as a person?', fields: [{ id: 'P6.a2.1', kind: 'text' }] },
        { id: 'P6.a2.2', title: 'When it started.', body: 'When did you first feel this way? Name the memory and your age then.', fields: [
          { id: 'P6.a2.2', kind: 'line', label: 'The memory' }, { id: 'P6.a2.2.age', kind: 'number', label: 'Your age then' }] },
        { id: 'P6.a2.3', title: 'The memory, now.', body: 'Bring up that memory and describe it in the present tense: "I am 14. I am standing…". Then: what does it say about you?', fields: [{ id: 'P6.a2.3', kind: 'text' }] },
        { id: 'P6.a2.4', title: 'Your belief sentence.', body: 'Sum up what the picture and the memory mean about you, in one or two sentences.', note: 'The sentence is saved to this memory.',
          fields: [{ id: 'P6.a2.4', kind: 'line', hint: 'For example, "I am odd and people will reject me".' }] },
        { id: 'P6.aR', title: 'Ratings now', fields: [], ratings: { measures: ['belief', 'image_distress'], into: 'before' } },
        { id: 'P6.a3.1', title: 'Evidence then.', body: 'The evidence you had for the belief at that age.', fields: [{ id: 'P6.a3.1', kind: 'list' }] },
        { id: 'P6.a3.2', title: 'Evidence now.', body: 'The evidence you have now, as an adult. Include what the event says about the people who did it.', fields: [{ id: 'P6.a3.2', kind: 'list' }] },
        { id: 'P6.a3.3', title: "Times it wasn't true.", body: 'Examples of times you were not rejected or laughed at.', fields: [{ id: 'P6.a3.3', kind: 'list' }] },
        { id: 'P6.a3.4', title: 'What the adult knows.', body: 'In a few sentences: what does your adult self know now that your younger self couldn\'t?', note: "You'll use this in Part B.", fields: [{ id: 'P6.a3.4', kind: 'text' }] },
      ] },
      { id: 'B', title: 'Part B: Rescripting', steps: [
        { id: 'P6.b4.1', title: 'How does the memory feel now?', fields: [{ id: 'P6.b4.1', kind: 'text' }] },
      ] },
    ],
  },
  {
    id: 'P7', name: 'Behavioural experiment', sourceTag: '[S03, S40]',
    intro: "Test a prediction in real life. Pick a situation you've avoided since being laughed at, write what you think will happen, go in without your usual safety behaviour, and compare.",
    length: ['10 minutes to plan, then the real situation, then 5 minutes to log.'],
    before: ['A real situation you can enter this week: a place, a group, a meeting. You will need to actually go.'],
    notice: 'The gap between the prediction and what happened. And what dropping the safety behaviour felt like.',
    tags: ['real life', 'going back'],
    footer: "The programme this comes from used weekly sessions and daily practice; the details of its exercises weren't in the paper [S03].",
    parts: [
      { id: '1', title: 'Part 1: Plan', endLine: "Come back here after you've done it. It stays open for 14 days.", steps: [
        { id: 'P7.s1', title: 'The situation.', body: 'A situation you now avoid since being laughed at.', special: 'avoidPick', fields: [{ id: 'P7.s1', kind: 'line' }], note: 'Pick from my avoided list' },
        { id: 'P7.s1b', title: 'Where I am now.', fields: [{ id: 'P7.s1b', kind: 'line', optional: true }] },
        { id: 'P7.s2', title: 'Your prediction.', body: 'What do you predict will happen?', fields: [
          { id: 'P7.s2', kind: 'text' }, { id: 'P7.s2.sure', kind: 'scale', label: 'How sure are you?', low: 'not at all', high: 'completely sure' }] },
        { id: 'P7.s3', title: "The safety behaviour you'll drop.", body: 'For example: over-preparing, avoiding eye contact, staying silent, leaving early.', fields: [{ id: 'P7.s3', kind: 'line' }] },
        { id: 'P7.s3b', title: 'When.', special: 'calendar', fields: [{ id: 'P7.s3b', kind: 'date', optional: true }] },
      ] },
      { id: '2', title: 'Part 2: What happened', steps: [
        { id: 'P7.s4', title: 'What happened?', fields: [{ id: 'P7.s4', kind: 'text' }] },
        { id: 'P7.s5', title: 'Compare.', body: 'How did it compare with your prediction?', fields: [
          { id: 'P7.s5', kind: 'text' }, { id: 'P7.s5.sure', kind: 'scale', label: 'How sure are you now of the original prediction?', low: 'not at all', high: 'completely sure' }] },
        { id: 'P7.s5b', title: 'Take it off my avoided list.', special: 'avoidOff', fields: [{ id: 'P7.s5b', kind: 'tick', label: 'Take it off my avoided list.', optional: true }] },
      ] },
    ],
  },
  {
    id: 'P8', name: 'Notice and let it settle', sourceTag: '[AI idea, from S04]', label: 'untested',
    intro: 'Two or three minutes of doing nothing on purpose: you name the sting in your body and let it peak and fall. It comes from the strategy students picked most in a single-session study.',
    length: ['2–3 minutes.'], before: ['Nothing. Anywhere is fine.'],
    notice: 'Whether the sting rises before it falls, and where it sits.',
    tags: ['body', 'settle'],
    parts: [{ id: 'main', steps: [
      { id: 'P8.s1', title: 'Name it.', body: 'Where do you feel the sting? Name it: "this is the sting, in my chest and face".', fields: [{ id: 'P8.s1', kind: 'line' }] },
      { id: 'P8.s2', title: 'Let it settle.', body: "Breathe normally. Do nothing. Watch the sting rise, peak and fall. You don't have to make it go.", timer: { minutes: 2, extendTo: 3 }, fields: [] },
    ] }],
  },
  {
    id: 'P9', name: 'What happened to me', sourceTag: '[AI idea, from S35, S37, S38, S39, S11]', label: 'untested',
    intro: 'Sort out what happened before working on how you feel. You write the bare facts, tick what was present, note who laughed, and decide where the blame sits. Do it once for each moment.',
    length: ['10–15 minutes.'], before: ['A few quiet minutes.'],
    notice: 'Whether the blame moves when the facts are on the page.',
    tags: ['sorting out', 'blame'],
    parts: [{ id: 'main', steps: [
      { id: 'P9.s1', title: 'The bare facts.', body: 'What happened, as a camera would have recorded it. No interpretations yet.', fields: [{ id: 'P9.s1', kind: 'text' }] },
      { id: 'P9.s2', title: 'Which were present? [S35]', fields: [{ id: 'P9.s2', kind: 'ticks', options: [
        'Loss of standing: I was made to look less.', 'Being shut out: I was excluded or rejected.',
        'Arbitrariness: it came out of nowhere, or for no reason.', 'Injustice with no remedy: it was unfair, and there was nothing I could do then.'] }] },
      { id: 'P9.s3', title: 'Who laughed? [S38]', fields: [
        { id: 'P9.s3', kind: 'choice', options: ['Nobody', 'one person', 'a few', 'many', 'not sure'] },
        { id: 'P9.s3.who', kind: 'line', label: 'Who, if you know', optional: true }] },
      { id: 'P9.s3b', title: 'What was targeted?', body: 'Which value or part of you did it aim at? For example: competence, looks, background, honesty [S38].', fields: [{ id: 'P9.s3b', kind: 'line' }] },
      { id: 'P9.s4', title: 'Markers.', body: 'Were there playful signals? [S11]', fields: [
        { id: 'P9.s4', kind: 'ticks', options: ['exaggeration', 'a playful tone', 'a grin or laugh from the teaser', 'a nickname', 'none'] },
        { id: 'P9.s4.rel', kind: 'choice', label: 'Your relationship to the person:', options: ['stranger', 'acquaintance', 'friend', 'partner', 'family', 'colleague', 'boss or teacher', 'other'] }] },
      { id: 'P9.s5', title: 'How unfair was it?', fields: [
        { id: 'P9.s5', kind: 'scale', low: 'not unfair at all', high: 'completely unfair' },
        { id: 'P9.s5.blame', kind: 'choice', label: 'Where does the blame sit? [S39, S37]', options: ['Mostly me', 'mostly them', 'shared'] }] },
      { id: 'P9.s6', title: 'One sentence.', body: "Read it, and tick when you've read it: \"This was done to me; what I do next is mine.\"", fields: [{ id: 'P9.s6', kind: 'tick', label: 'Read' }] },
      { id: 'P9.s6b', title: 'Add a place or person to my avoided list.', special: 'avoidAdd', fields: [{ id: 'P9.s6b', kind: 'tick', label: 'Add a place or person to my avoided list.', optional: true }] },
    ] }],
  },
  {
    id: 'P10', name: 'Anger without aggression', sourceTag: '[AI idea, from S36]', label: 'untested',
    intro: 'Anger can show you what you need. Write it out uncensored, then turn it into a need, then into one constructive step. Nothing is sent.',
    length: ['10–15 minutes.'], before: ["A private moment. The first page is never sent, and it isn't kept unless you choose."],
    notice: 'What the anger is asking for, underneath.',
    tags: ['anger', 'writing'],
    parts: [{ id: 'main', steps: [
      { id: 'P10.s1', title: 'Write it out.', body: "Write the anger uncensored for 5 minutes. It won't be sent.", timer: { minutes: 5 }, special: 'keepPage',
        fields: [{ id: 'P10.s1', kind: 'text' }, { id: 'P10.s1.keep', kind: 'tick', label: 'Keep this page', below: 'Saves it to your journal. Unticked, it is deleted at the end of the session.' }] },
      { id: 'P10.s2', title: 'What it says I need.', fields: [
        { id: 'P10.s2', kind: 'ticks', options: ['Respect', 'a boundary', 'distance', 'an apology', 'something else'] },
        { id: 'P10.s2.other', kind: 'line', label: 'Something else:', optional: true, showIf: { field: 'P10.s2', includes: 'something else' } }] },
      { id: 'P10.s3', title: 'One constructive step.', body: "One step that serves that need. A revenge step doesn't count.", fields: [{ id: 'P10.s3', kind: 'text', hint: 'It can be small, or "not yet".' }] },
    ] }],
  },
  {
    id: 'P11', name: 'What it took', sourceTag: '[AI idea, from S35]', label: 'untested',
    intro: "Name what the moment took from you, accept that it can't be made not to have happened, and see what remains. Do it once or twice for each moment.",
    length: ['10–15 minutes.'], before: ["A quiet moment. It can be sad; that's part of it."],
    notice: 'What remains untouched.',
    tags: ['loss', 'writing'],
    footer: 'Saved to the journal as "What it took" (can be deleted there).',
    parts: [{ id: 'main', steps: [
      { id: 'P11.s1', title: 'What it took.', body: 'For example: standing in that group, trust, ease, a friendship.', fields: [{ id: 'P11.s1', kind: 'list' }] },
      { id: 'P11.s2', title: 'It happened.', body: 'Write that it cannot be made not to have happened. In your own words.', fields: [{ id: 'P11.s2', kind: 'text' }] },
      { id: 'P11.s3', title: 'What remains.', body: 'What did it not touch?', fields: [{ id: 'P11.s3', kind: 'list' }] },
      { id: 'P11.s4', title: 'Letting go of one demand.', body: 'One thing you are not going to keep demanding back.', fields: [{ id: 'P11.s4', kind: 'line' }] },
    ] }],
  },
  {
    id: 'P12', name: 'Response choice', sourceTag: '[AI idea, from S11, S39, S36]', label: 'untested',
    intro: 'Decide whether and how to answer, including doing nothing. You list the options, weigh each, and choose one.',
    length: ['10 minutes.'], before: ['Nothing.'],
    notice: 'Whether "nothing for now" feels like a choice rather than a defeat.',
    tags: ['response', 'plan'],
    parts: [{ id: 'main', steps: [
      { id: 'P12.s1', title: 'The options:', note: 'Revenge is not on the list.', fields: [{ id: 'P12.s1', kind: 'ticks', allowOther: true,
        options: ['say nothing', 'a light counter', 'a calm, clear sentence', 'talk to one person later', 'step away from that group'] }] },
      { id: 'P12.s2', title: 'Weigh each option.', body: 'For each ticked option: Cost / Gain / Is it safe?', special: 'p12options', fields: [] },
      { id: 'P12.s3', title: 'Choose one.', body: '"Nothing for now" is a full choice.', fields: [
        { id: 'P12.s3', kind: 'choice', optionsFrom: 'P12.s1' },
        { id: 'P12.s3.sentence', kind: 'text', label: "If you'll say something, write the sentence.", optional: true }] },
      { id: 'P12.s4', title: 'Telling someone?', note: '"No one for now" is a full answer.', fields: [
        { id: 'P12.s4', kind: 'choice', options: ['No one for now', 'Someone'] },
        { id: 'P12.s4.who', kind: 'line', label: 'If someone: who?', hint: 'If you tell someone, pick a person who was not in the laughing group [me].', showIf: { field: 'P12.s4', equals: 'Someone' } }] },
      { id: 'P12.s5', title: 'When.', special: 'calendar', fields: [{ id: 'P12.s5', kind: 'date', optional: true }] },
    ] }],
  },
  {
    id: 'P13', name: 'Reconnection step', sourceTag: '[AI idea, from S36, S35]', label: 'untested',
    intro: 'One small step back towards people or things you care about, each week: a message to a trusted friend, or an hour on an interest you dropped.',
    length: ['5 minutes to plan, the step itself, then 5 minutes to log.'],
    before: ["One person you trust, or one interest you've let go. You'll do the step in real life."],
    notice: 'Whether the urge to hide changes after the step.',
    tags: ['connection', 'real life'],
    parts: [
      { id: '1', title: 'Part 1: Plan', endLine: 'Come back after the step. It stays open for 14 days.', steps: [
        { id: 'P13.s1', title: "This week's step.", special: 'calendar', fields: [
          { id: 'P13.s1', kind: 'choice', options: ['A message to a trusted friend', 'An hour on an interest I dropped', 'Something else'] },
          { id: 'P13.s1.what', kind: 'line', label: 'What exactly' },
          { id: 'P13.s1.when', kind: 'date', label: 'When', optional: true }] },
      ] },
      { id: '2', title: 'Part 2: How it went', steps: [
        { id: 'P13.s2', title: 'How did it go?', fields: [{ id: 'P13.s2', kind: 'text' }] },
        { id: 'P13.s2b', title: 'Add a note to Trust and connection.', special: 'trustNote', fields: [{ id: 'P13.s2b', kind: 'tick', label: 'Add a note to Trust and connection.', optional: true }] },
      ] },
    ],
  },
];

export const practiceById = Object.fromEntries(practices.map((p) => [p.id, p])) as Record<PracticeId, PracticeDef>;
export const practiceIds = practices.map((p) => p.id);

/** P12 step 2: "Is it safe?" choices. */
export const p12Safe = ['yes', 'not sure', 'no'];
/** P6 Part C optional field. */
export const p6FollowupField = { id: 'P6.c1.1', label: "Anything that's changed?" };

/** P6 Part B stage prompts; also the scripts for the recordings. */
export const p6Prompts: Record<'b1' | 'b2' | 'b3' | 'b4', { title: string; text: string }> = {
  b1: { title: 'Stage 1: Relive it', text: 'Close your eyes. Let yourself go back to the memory. [pause] You are {age} again. It is happening now. [pause] Notice where you are. What you can see. What you can hear. [pause] Notice what is being said, and who is there. [pause] Notice what you feel, and where you feel it in your body. [pause] Stay with the scene and let it run to its end, in the present tense, as if it is happening now. [long pause] When you hear the soft sound, let the scene fade.' },
  b2: { title: 'Stage 2: Watch as the adult', text: 'Keep your eyes closed. Go back to the same scene. This time you are there as the adult you are today. [pause] You are standing in the room, and you can see your younger self. [pause] Watch what happens to them. Watch what the others do. [pause] Notice what you know now that your younger self couldn\'t know then. About them. About the others. About what this says about the people who did it. [long pause] Ask yourself: what does my younger self need right now? [long pause] When you hear the soft sound, let the scene fade.' },
  b3: { title: 'Stage 3: The adult steps in', text: 'Keep your eyes closed. Go back into the scene as your younger self, at {age}. [pause] This time your adult self is in the room with you. [pause] Let your adult self say what you need to hear. Let them tell you what they know now. [pause] Let them take your side, and step in if something needs to be stopped or said. [long pause] As your younger self, you can ask for what you need. Ask it now. [long pause] Let your adult self give it, in whatever way fits. [long pause] Stay as long as you need. When nothing more needs to be said or done, and you feel calm and comforted, tap the screen.' },
  b4: { title: 'Close', text: "Let the scene go. [pause] Notice your body where it is now: your feet, your hands, the chair or the floor under you. [pause] Take a few ordinary breaths. [pause] When you're ready, open your eyes." },
};

export const p6PromptIntro = 'Read slowly. In recordings, leave the pauses marked `[pause]`; roughly 5–10 seconds each.';

export const p4Scripts: Record<'compassion' | 'breathing', { title: string; text: string }> = {
  compassion: { title: 'Compassion (about 10 minutes)', text: "Settle into a position that feels comfortable. You can close your eyes or let your gaze rest on the floor. [pause] Notice your breathing, without changing it. [long pause] Bring to mind the problem you just wrote about. Not every detail. Just its shape, and how it feels. [long pause] Notice where it sits in your body. [long pause] Now imagine someone who cares about you, a friend, or a wise and kind person, real or imagined, sitting beside you. They know what happened. [pause] They are not shocked, and they are not judging. [long pause] Let them say to you: this hurt. It makes sense that it hurt. [long pause] Let them say: anyone could have felt this. You're not alone in it. [long pause] Let them say: this moment will pass. [long pause] Notice what it's like to receive that. It's fine if part of you pushes it away. [long pause] Now see if you can say the same things to yourself, in your own words, silently. [long pause] This hurt. It makes sense. I'm not the only one. It will pass. [long pause] Rest here for a while. [long pause] [long pause] When you're ready, bring your attention back to the room, and open your eyes. Then write the advice you'd give yourself." },
  breathing: { title: 'Relaxed breathing (about 10 minutes)', text: "Settle into a position that feels comfortable. You can close your eyes or let your gaze rest on the floor. [pause] Notice your breathing, without changing it. [long pause] Now let the out-breath become a little longer than the in-breath. Breathe in, and out slowly. [long pause] In through the nose, and out slowly. [long pause] If your mind wanders, that's normal. Bring it back to the next out-breath. [long pause] Notice your shoulders. Let them drop a little on the out-breath. [long pause] Notice your jaw. Let it soften. [long pause] Notice your hands. Let them rest. [long pause] Keep breathing slowly, the out-breath a little longer. [long pause] [long pause] Rest here. [long pause] [long pause] When you're ready, let your breathing return to normal, bring your attention back to the room, and open your eyes. Then write the advice you'd give yourself." },
};

export const p4ScriptIntro = "S05 used a 10-minute compassion recording and a 10-minute relaxed-breathing recording; their texts are not available. These scripts are written for this app. Read slowly; total speaking time is about 4 minutes, and the silences fill the rest of the 10. Long pauses are 20–40 seconds. `[AI idea]`";

/** Door-1 chooser order (R8). */
export const door1Choices: PracticeId[] = ['P9', 'P10', 'P11', 'P12', 'P2', 'P3'];
/** R17: order for "never tried". */
export const untriedOrder: PracticeId[] = ['P9', 'P8', 'P12', 'P10', 'P11', 'P3', 'P2', 'P13', 'P7', 'P5', 'P4', 'P1', 'P6'];
/** R21: study card offered after each practice. */
export const offeredCards: Record<PracticeId, string[]> = {
  P1: ['Q08', 'C3.1', 'K14'], P2: ['X2', 'C3.2', 'K16'], P3: ['K17', 'X2', 'C2.4'], P4: ['K15', 'C3.2'],
  P5: ['V6', 'Q10', 'C3.3'], P6: ['V2', 'Q07', 'C3.5'], P7: ['K19', 'K25', 'C3.6'], P8: ['Q10', 'C1.3'],
  P9: ['M1', 'C2.2', 'C1.1'], P10: ['V4', 'Q02', 'K11'], P11: ['V7', 'C2.5', 'K13'], P12: ['K02', 'C2.3', 'Q06'],
  P13: ['K12', 'K10', 'C2.6'],
};
