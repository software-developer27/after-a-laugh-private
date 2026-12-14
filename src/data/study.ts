// Study content from CONTENT_PART1.md. Edit freely; long card texts are in ./cards/*.md.
import type { CardMeta, Chapter, Passage, QuickCheckQuestion, PathItem, Flashcard, GlossaryTerm } from './content.types';

export const chapterList: Chapter[] = [
  {
    "id": "Ch1",
    "title": "What happens",
    "intro": "What goes on in the moment itself: what makes a joke a jab, what humiliation is made of, why laughter adds weight, and why the usual urge is to disappear.",
    "cards": ["C1.1", "K01", "K02", "Q06", "C1.2", "K08", "K03", "C1.3", "V5", "X3", "Q04", "C1.4", "K06", "K07", "M1", "Q05", "C1.5", "K09", "Q03", "QC1"]
  },
  {
    "id": "Ch2",
    "title": "What it means",
    "intro": "How clinical and relational writers understand humiliation: as something done to a person, different from shame, with a typical course and a way through.",
    "cards": ["C2.1", "K04", "C2.2", "K05", "X1", "Q01", "C2.3", "C2.4", "C2.5", "K13", "V7", "C2.6", "K10", "K12", "K11", "V4", "Q02", "K24", "QC2"]
  },
  {
    "id": "Ch3",
    "title": "What helps",
    "intro": "What the self-help research offers: writing to yourself with kindness, testing thoughts, a single structured sitting, rescripting old memories, and going back into avoided situations. Plus what the research can't tell you.",
    "cards": ["C3.1", "K14", "K17", "Q08", "X2", "C3.2", "K15", "K16", "K18", "Q09", "C3.3", "V6", "Q10", "C3.4", "K20", "K21", "V1", "V3", "C3.5", "K22", "V2", "Q07", "C3.6", "K19", "K25", "K23", "Q11", "C3.7", "Q12", "Q13", "C3.8", "QC3"]
  },
  {
    "id": "Ch4",
    "title": "Watching what works for me `[AI idea]`",
    "intro": "How to read your own numbers without fooling yourself.",
    "cards": ["C4.1", "C4.2", "C4.3", "QC4"]
  }
];

export const cardMeta: CardMeta[] = [
  {
    "id": "C1.1",
    "type": "reading",
    "title": "A joke, a jab, or both",
    "sources": [
      "S11",
      "S35"
    ]
  },
  {
    "id": "C1.2",
    "type": "reading",
    "title": "What humiliation is made of",
    "sources": [
      "S37",
      "S38"
    ]
  },
  {
    "id": "C1.3",
    "type": "reading",
    "title": "Why the laughter matters",
    "sources": [
      "S38"
    ]
  },
  {
    "id": "C1.4",
    "type": "reading",
    "title": "Unfair, and still taken in",
    "sources": [
      "S39"
    ]
  },
  {
    "id": "C1.5",
    "type": "reading",
    "title": "Hiding, not hitting back",
    "sources": [
      "S37",
      "S36",
      "S40",
      "S03"
    ]
  },
  {
    "id": "C2.1",
    "type": "reading",
    "title": "Something done to you",
    "sources": [
      "S35",
      "S36",
      "S38",
      "S39"
    ]
  },
  {
    "id": "C2.2",
    "type": "reading",
    "title": "Where the blame goes",
    "sources": [
      "S35",
      "S36",
      "S37",
      "S39",
      "S01",
      "S02"
    ]
  },
  {
    "id": "C2.3",
    "type": "reading",
    "title": "The usual course",
    "sources": [
      "S35",
      "S37"
    ]
  },
  {
    "id": "C2.4",
    "type": "reading",
    "title": "Why taking the blame feels safer",
    "sources": [
      "S35",
      "S40"
    ]
  },
  {
    "id": "C2.5",
    "type": "reading",
    "title": "What it took",
    "sources": [
      "S35",
      "S38"
    ]
  },
  {
    "id": "C2.6",
    "type": "reading",
    "title": "Anger without aggression, and the way back to people",
    "sources": [
      "S36",
      "S39"
    ]
  },
  {
    "id": "C3.1",
    "type": "reading",
    "title": "Two ways of talking to yourself",
    "sources": [
      "S01",
      "S02"
    ]
  },
  {
    "id": "C3.2",
    "type": "reading",
    "title": "That it works is clearer than why",
    "sources": [
      "S02",
      "S01",
      "S10"
    ]
  },
  {
    "id": "C3.3",
    "type": "reading",
    "title": "One sitting",
    "sources": [
      "S04"
    ]
  },
  {
    "id": "C3.4",
    "type": "reading",
    "title": "Old pictures",
    "sources": [
      "S40"
    ]
  },
  {
    "id": "C3.5",
    "type": "reading",
    "title": "Rescripting: changing what an old memory means",
    "sources": [
      "S40"
    ]
  },
  {
    "id": "C3.6",
    "type": "reading",
    "title": "Going back in",
    "sources": [
      "S03",
      "S40"
    ]
  },
  {
    "id": "C3.7",
    "type": "reading",
    "title": "What self-help can and can't do",
    "sources": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S08",
      "S09",
      "S10"
    ]
  },
  {
    "id": "C3.8",
    "type": "reading",
    "title": "The six untested practices",
    "sources": [
      "S04",
      "S11",
      "S35",
      "S36",
      "S37",
      "S38",
      "S39"
    ]
  },
  {
    "id": "C4.1",
    "type": "reading",
    "title": "What one session can show",
    "sources": [
      "S02",
      "S03",
      "S40"
    ]
  },
  {
    "id": "C4.2",
    "type": "reading",
    "title": "What can mislead you",
    "sources": [
      "S01",
      "S02",
      "S03"
    ]
  },
  {
    "id": "C4.3",
    "type": "reading",
    "title": "Reading My effects",
    "sources": []
  },
  {
    "id": "K01",
    "type": "concept",
    "title": "Teasing",
    "sources": [
      "S11",
      "S35"
    ]
  },
  {
    "id": "K02",
    "type": "concept",
    "title": "Off-record markers",
    "sources": [
      "S11"
    ]
  },
  {
    "id": "K03",
    "type": "concept",
    "title": "Humiliation (the feeling)",
    "sources": [
      "S38",
      "S39"
    ]
  },
  {
    "id": "K04",
    "type": "concept",
    "title": "Humiliation (the act)",
    "sources": [
      "S35",
      "S38",
      "S39"
    ]
  },
  {
    "id": "K05",
    "type": "concept",
    "title": "Shame and humiliation",
    "sources": [
      "S01",
      "S35",
      "S36",
      "S37",
      "S39"
    ]
  },
  {
    "id": "K06",
    "type": "concept",
    "title": "Paradox of humiliation",
    "sources": [
      "S39"
    ]
  },
  {
    "id": "K07",
    "type": "concept",
    "title": "Humiliator, victim, witness",
    "sources": [
      "S36",
      "S38",
      "S39"
    ]
  },
  {
    "id": "K08",
    "type": "concept",
    "title": "Prototype of humiliation",
    "sources": [
      "S37"
    ]
  },
  {
    "id": "K09",
    "type": "concept",
    "title": "Internalizing and externalizing",
    "sources": [
      "S36",
      "S37"
    ]
  },
  {
    "id": "K10",
    "type": "concept",
    "title": "Condemned isolation",
    "sources": [
      "S36"
    ]
  },
  {
    "id": "K11",
    "type": "concept",
    "title": "Waging good conflict",
    "sources": [
      "S36"
    ]
  },
  {
    "id": "K12",
    "type": "concept",
    "title": "Growth-fostering relationship",
    "sources": [
      "S36"
    ]
  },
  {
    "id": "K13",
    "type": "concept",
    "title": "Mourning and restitution",
    "sources": [
      "S35"
    ]
  },
  {
    "id": "K14",
    "type": "concept",
    "title": "Self-compassion",
    "sources": [
      "S01",
      "S02",
      "S36"
    ]
  },
  {
    "id": "K15",
    "type": "concept",
    "title": "Soothing system",
    "sources": [
      "S02"
    ]
  },
  {
    "id": "K16",
    "type": "concept",
    "title": "Fear of self-compassion",
    "sources": [
      "S01",
      "S02"
    ]
  },
  {
    "id": "K17",
    "type": "concept",
    "title": "Cognitive restructuring",
    "sources": [
      "S02",
      "S03"
    ]
  },
  {
    "id": "K18",
    "type": "concept",
    "title": "Post-event processing",
    "sources": [
      "S02"
    ]
  },
  {
    "id": "K19",
    "type": "concept",
    "title": "Safety behaviours",
    "sources": [
      "S03",
      "S40"
    ]
  },
  {
    "id": "K20",
    "type": "concept",
    "title": "Socially traumatic event",
    "sources": [
      "S40"
    ]
  },
  {
    "id": "K21",
    "type": "concept",
    "title": "Encapsulated belief",
    "sources": [
      "S40"
    ]
  },
  {
    "id": "K22",
    "type": "concept",
    "title": "Imagery rescripting",
    "sources": [
      "S40"
    ]
  },
  {
    "id": "K23",
    "type": "concept",
    "title": "Fear of positive evaluation",
    "sources": [
      "S03"
    ]
  },
  {
    "id": "K24",
    "type": "concept",
    "title": "Recovery stages",
    "sources": [
      "S46"
    ]
  },
  {
    "id": "K25",
    "type": "concept",
    "title": "Behavioural experiment `[AI idea card, from S03, S40]`",
    "sources": [
      "S03",
      "S40"
    ]
  },
  {
    "id": "X1",
    "type": "compare",
    "title": "Shame and humiliation",
    "sources": [
      "S01",
      "S02",
      "S35",
      "S36",
      "S37",
      "S39"
    ]
  },
  {
    "id": "X2",
    "type": "compare",
    "title": "Short letter and thought record",
    "sources": [
      "S02"
    ]
  },
  {
    "id": "X3",
    "type": "compare",
    "title": "Laughter and support",
    "sources": [
      "S38"
    ]
  },
  {
    "id": "V1",
    "type": "case",
    "title": "Rob, 16 and 28",
    "sources": [
      "S40"
    ]
  },
  {
    "id": "V2",
    "type": "case",
    "title": "Megan, 18 and 30",
    "sources": [
      "S40"
    ]
  },
  {
    "id": "V3",
    "type": "case",
    "title": "The girl at the wall, 13",
    "sources": [
      "S40"
    ]
  },
  {
    "id": "V4",
    "type": "case",
    "title": "Stacy",
    "sources": [
      "S36"
    ]
  },
  {
    "id": "V5",
    "type": "case",
    "title": "The political discussion",
    "sources": [
      "S38"
    ]
  },
  {
    "id": "V6",
    "type": "case",
    "title": "The classroom",
    "sources": [
      "S04"
    ]
  },
  {
    "id": "V7",
    "type": "case",
    "title": "Améry",
    "sources": [
      "S35"
    ]
  },
  {
    "id": "Q01",
    "type": "passage",
    "title": "Leask 2013, p. 131 [S35]",
    "sources": [
      "S35"
    ]
  },
  {
    "id": "Q02",
    "type": "passage",
    "title": "Hartling and Lindner 2016, p. 386 [S36]",
    "sources": [
      "S36"
    ]
  },
  {
    "id": "Q03",
    "type": "passage",
    "title": "Elshout et al. 2017, PDF p. 14 [S37]",
    "sources": [
      "S37"
    ]
  },
  {
    "id": "Q04",
    "type": "passage",
    "title": "Mann et al. 2017, PDF p. 5 [S38]",
    "sources": [
      "S38"
    ]
  },
  {
    "id": "Q05",
    "type": "passage",
    "title": "Borrego-Ruiz and Fernández 2024, p. 45 [S39]",
    "sources": [
      "S39"
    ]
  },
  {
    "id": "Q06",
    "type": "passage",
    "title": "Keltner et al. 2001, p. 229 [S11]",
    "sources": [
      "S11"
    ]
  },
  {
    "id": "Q07",
    "type": "passage",
    "title": "Wild and Clark 2011, p. 437 [S40]",
    "sources": [
      "S40"
    ]
  },
  {
    "id": "Q08",
    "type": "passage",
    "title": "Swee et al. 2023, p. 859 [S01]",
    "sources": [
      "S01"
    ]
  },
  {
    "id": "Q09",
    "type": "passage",
    "title": "Stevenson et al. 2019, p. 10 [S02]",
    "sources": [
      "S02"
    ]
  },
  {
    "id": "Q10",
    "type": "passage",
    "title": "Ghosh et al. 2023, p. 13 [S04]",
    "sources": [
      "S04"
    ]
  },
  {
    "id": "Q11",
    "type": "passage",
    "title": "Kählke et al. 2019, p. 5 [S03]",
    "sources": [
      "S03"
    ]
  },
  {
    "id": "Q12",
    "type": "passage",
    "title": "Karyotaki et al. 2018, PDF p. 3 [S09]",
    "sources": [
      "S09"
    ]
  },
  {
    "id": "Q13",
    "type": "passage",
    "title": "Borghouts et al. 2021, PDF p. 14 [S08]",
    "sources": [
      "S08"
    ]
  },
  {
    "id": "M1",
    "type": "map",
    "title": "Taken in, unfair: humiliation, shame or anger [S39]",
    "sources": [
      "S38",
      "S39"
    ]
  },
  {
    "id": "QC1",
    "type": "quickcheck",
    "title": "What happens",
    "sources": []
  },
  {
    "id": "QC2",
    "type": "quickcheck",
    "title": "What it means",
    "sources": []
  },
  {
    "id": "QC3",
    "type": "quickcheck",
    "title": "What helps",
    "sources": []
  },
  {
    "id": "QC4",
    "type": "quickcheck",
    "title": "Reading your numbers `[AI idea]`",
    "sources": []
  }
];

export const passages: Record<string, Passage> = {
  "Q01": {
    "quote": "Humiliation leads to a strong sense that one has been wronged",
    "cite": "Leask 2013, p. 131 [S35]",
    "commentary": "The core contrast with shame: humiliation points the blame outward. This sentence is behind P9 and the self-blame rating."
  },
  "Q02": {
    "quote": "Anger without aggression can motivate people to clarify their interests and concerns",
    "cite": "Hartling and Lindner 2016, p. 386 [S36]",
    "commentary": "The basis of P10. Anger becomes information about what you need, not a plan of attack."
  },
  "Q03": {
    "quote": "avoidance is a more prototypical response than revenge",
    "cite": "Elshout et al. 2017, PDF p. 14 [S37]",
    "commentary": "Expect hiding more than hitting back. That is why urge to hide is in the daily check-in."
  },
  "Q04": {
    "quote": "support from someone in the audience did not reduce reports of humiliation",
    "cite": "Mann et al. 2017, PDF p. 5 [S38]",
    "commentary": "Comfort afterwards does not undo the laughter. If it didn't help, the study would have predicted that."
  },
  "Q05": {
    "quote": "internalizing a devaluation of the “self” imposed by others if it is considered unfair",
    "cite": "Borrego-Ruiz and Fernández 2024, p. 45 [S39]",
    "commentary": "The paradox: you can see that the put-down was unfair and still take it in. The work is on the taking in."
  },
  "Q06": {
    "quote": "an intentional provocation accompanied by playful markers",
    "cite": "Keltner et al. 2001, p. 229 [S11]",
    "commentary": "Words for judging whether it was play: the markers. P9 step 4 uses them."
  },
  "Q07": {
    "quote": "what this says about the bullies rather than the patient",
    "cite": "Wild and Clark 2011, p. 437 [S40]",
    "commentary": "Restructuring turns the meaning outward. A useful line for P3 and for Part A of P6."
  },
  "Q08": {
    "quote": "in a warm, caring, and gentle tone of voice",
    "cite": "Swee et al. 2023, p. 859 [S01]",
    "commentary": "How the letter is read aloud in P1, an often-skipped step."
  },
  "Q09": {
    "quote": "self-compassion interventions might operate through non-specific treatment effects",
    "cite": "Stevenson et al. 2019, p. 10 [S02]",
    "commentary": "Expectation may do part of the work, which is one reason to compare fairly and to rate expectation."
  },
  "Q10": {
    "quote": "noticing physiological feelings and trusting that they will reduce",
    "cite": "Ghosh et al. 2023, p. 13 [S04]",
    "commentary": "The strategy students picked most, and the root of P8."
  },
  "Q11": {
    "quote": "easier to integrate into daily life",
    "cite": "Kählke et al. 2019, p. 5 [S03]",
    "commentary": "Why people chose a self-help format, and why sessions here are short with a clear end."
  },
  "Q12": {
    "quote": "do not respond to symptom deterioration",
    "cite": "Karyotaki et al. 2018, PDF p. 3 [S09]",
    "commentary": "A self-run app won't notice if you get worse; you have to. Hence the plain trend line on Home."
  },
  "Q13": {
    "quote": "a low-cost alternative to human support",
    "cite": "Borghouts et al. 2021, PDF p. 14 [S08]",
    "commentary": "Automated reminders as a stand-in for a coach. Here they are calendar files you choose to add."
  }
};

export const quickChecks: Record<string, QuickCheckQuestion[]> = {
  "QC1": [
    {
      "q": "Which feature is most central to humiliation in people's own descriptions?",
      "options": [
        "Revenge",
        "Being belittled and ridiculed",
        "Rumination",
        "Anger"
      ],
      "correct": 1,
      "explanation": "In the prototype study, belittling and ridicule were central; revenge, rumination and anger were peripheral [S37]."
    },
    {
      "q": "In the scenario study, what did audience support do?",
      "options": [
        "Lowered humiliation",
        "Raised humiliation",
        "Did not lower humiliation but lowered anger",
        "Had no effect at all"
      ],
      "correct": 2,
      "explanation": "Support didn't reduce reported humiliation; it did lower anger [S38]."
    },
    {
      "q": "According to the appraisal model, a put-down that is taken in but not seen as unfair is closest to…",
      "options": [
        "Anger",
        "Shame",
        "Humiliation",
        "Teasing"
      ],
      "correct": 1,
      "explanation": "Taken in and unfair is humiliation; taken in without unfairness is shame [S39]."
    },
    {
      "q": "What makes a tease read as hostile?",
      "options": [
        "Many playful markers",
        "Few playful markers",
        "A friend saying it",
        "Laughter by the teaser"
      ],
      "correct": 1,
      "explanation": "Teases with few off-record markers read as attacks and raised anger and contempt [S11]."
    }
  ],
  "QC2": [
    {
      "q": "How does Leask describe humiliation?",
      "options": [
        "A personality trait",
        "A demonstrative exercise of power",
        "A misunderstanding",
        "A form of shame"
      ],
      "correct": 1,
      "explanation": "Leask treats it as an act done to a person [S35]."
    },
    {
      "q": "What is the risk of reading humiliation as shame?",
      "options": [
        "None",
        "Assuming the person feels responsible",
        "Making the person angrier",
        "Missing the audience"
      ],
      "correct": 1,
      "explanation": "Both Leask and Hartling and Lindner warn about this [S35, S36]."
    },
    {
      "q": "Why can taking the blame feel attractive?",
      "options": [
        "It is usually accurate",
        "It makes the senseless feel explicable and controllable",
        "It lowers anger",
        "It brings support"
      ],
      "correct": 1,
      "explanation": "Leask: it feels like control, but it excuses the humiliator [S35]."
    },
    {
      "q": "In Hartling and Lindner's account, what comes first in recovery?",
      "options": [
        "Good conflict",
        "A growth-fostering relationship",
        "Revenge",
        "A revived interest"
      ],
      "correct": 1,
      "explanation": "In Stacy's case, the trusting relationship came first [S36]."
    }
  ],
  "QC3": [
    {
      "q": "In the 2019 trial, how did the short letter compare with the thought record?",
      "options": [
        "The letter was clearly better",
        "The thought record was clearly better",
        "They did equally well",
        "Neither helped"
      ],
      "correct": 2,
      "explanation": "Social anxiety fell the same amount with both [S02]."
    },
    {
      "q": "When were the trial's effects clearest?",
      "options": [
        "After one session",
        "At day 7",
        "1 and 5 weeks after stopping",
        "They faded after stopping"
      ],
      "correct": 2,
      "explanation": "Small at days 7 and 14, medium 1 and 5 weeks later [S02]."
    },
    {
      "q": "What is an encapsulated belief?",
      "options": [
        "A belief you keep secret",
        "One or two sentences of what an image and memory mean about me",
        "A thought you have during a practice",
        "A safety behaviour"
      ],
      "correct": 1,
      "explanation": "From Wild et al. 2008, used in rescripting [S40]."
    },
    {
      "q": "Did writing more letters bring more change in the full-letter trial?",
      "options": [
        "Yes, clearly",
        "No",
        "Only after 16 days",
        "Only for anxiety"
      ],
      "correct": 1,
      "explanation": "The number of letters did not go with the size of the change [S01]."
    }
  ],
  "QC4": [
    {
      "q": "Why does My effects show the starting level next to each average change?",
      "options": [
        "For decoration",
        "Because starting on a bad day makes any practice look good",
        "To rank practices",
        "Because the trials did"
      ],
      "correct": 1,
      "explanation": "Peaks fall back anyway; the starting level lets you see that."
    },
    {
      "q": "Why does the app wait for 7 sessions before showing an average?",
      "options": [
        "A rule from the trials",
        "A few sessions can easily mislead",
        "To make you practise more",
        "No reason"
      ],
      "correct": 1,
      "explanation": "The threshold is a guard against reading too much into small numbers [ENGINE_PATTERNS]."
    },
    {
      "q": "What can a same-day comparison of letter and thought record not show?",
      "options": [
        "Which one feels easier",
        "The effect that builds after you stop",
        "Your starting level",
        "Your expectation"
      ],
      "correct": 1,
      "explanation": "In the trial, most change showed 1 and 5 weeks after stopping [S02]."
    },
    {
      "q": "What is the context tag \"new event\" for?",
      "options": [
        "To mark a day when something else happened that could move the numbers",
        "To start a new moment",
        "To end a comparison",
        "To skip a check-in"
      ],
      "correct": 0,
      "explanation": "Tags explain odd days when you read your charts."
    }
  ]
};

export const readingPath: PathItem[] = [
  {
    "id": "RP01",
    "read": "Mann et al. 2017 [S38]",
    "why": "Short, and closest to the event: laughter and support",
    "start": "The scenarios and the results on laughter"
  },
  {
    "id": "RP02",
    "read": "Elshout et al. 2017 [S37]",
    "why": "What people mean by humiliation; gives you words for it",
    "start": "The table of central features"
  },
  {
    "id": "RP03",
    "read": "Leask 2013 [S35]",
    "why": "Humiliation as an act; the response sequence; mourning and trust",
    "start": "The pages on Améry (130–132)"
  },
  {
    "id": "RP04",
    "read": "Hartling and Lindner 2016 [S36]",
    "why": "Shame against humiliation; Stacy's case; anger without aggression",
    "start": "Stacy's case (385–387)"
  },
  {
    "id": "RP05",
    "read": "Borrego-Ruiz and Fernández 2024 [S39]",
    "why": "Appraisals, witnesses and agency; read after RP03 and RP04 to see the same ideas tested",
    "start": "Page 45"
  },
  {
    "id": "RP06",
    "read": "Keltner et al. 2001 [S11]",
    "why": "Long; read the definition and the off-record markers part first",
    "start": "Page 229 onwards"
  },
  {
    "id": "RP07",
    "read": "Swee et al. 2023 [S01], Table 2 on p. 859",
    "why": "The exact letter protocol behind P1",
    "start": "Table 2"
  },
  {
    "id": "RP08",
    "read": "Stevenson et al. 2019 [S02]",
    "why": "Letter against thought record; the discussion on why it may work",
    "start": "The discussion section"
  },
  {
    "id": "RP09",
    "read": "Wild and Clark 2011 [S40]",
    "why": "Read before trying P6; the Megan transcripts",
    "start": "Pages 437–441"
  },
  {
    "id": "RP10",
    "read": "Ghosh et al. 2023 [S04], then Kählke et al. 2019 [S03]",
    "why": "Single-session structure, then how people drop out of longer programmes",
    "start": "S04's description of the seven parts"
  },
  {
    "id": "RP11",
    "read": "Han and Kim 2023 [S10], Karyotaki et al. 2018 [S09], Borghouts et al. 2021 [S08]",
    "why": "What to expect from self-help",
    "start": "S09 first"
  },
  {
    "id": "RP12",
    "read": "If you can get them: Herman (S46), Torres and Bergner (S12), Burnham and Kocovski (S07)",
    "why": "Not read for this app; texts were not available",
    "start": "—"
  }
];

export const flashcards: Flashcard[] = [
  {
    "id": "F01",
    "front": "What is teasing, in Keltner's definition?",
    "back": "A deliberate provocation with playful markers that comments on something about the target",
    "source": "S11"
  },
  {
    "id": "F02",
    "front": "Name three off-record markers.",
    "back": "Exaggeration, tone of voice, laughter or a grin, nicknames",
    "source": "S11"
  },
  {
    "id": "F03",
    "front": "What happens when a tease has few markers?",
    "back": "It reads as hostile; in partners it raised anger and contempt",
    "source": "S11"
  },
  {
    "id": "F04",
    "front": "Which people tease more often and more hostilely?",
    "back": "People of higher status, and familiar people",
    "source": "S11"
  },
  {
    "id": "F05",
    "front": "Name the five central features of humiliation.",
    "back": "Belittled and ridiculed; small and powerless; wanting to leave; an audience; unfairness",
    "source": "S37"
  },
  {
    "id": "F06",
    "front": "Which features are peripheral to humiliation?",
    "back": "Revenge, rumination, anger",
    "source": "S37"
  },
  {
    "id": "F07",
    "front": "What is the typical response to humiliation?",
    "back": "Avoidance, more than revenge",
    "source": "S37"
  },
  {
    "id": "F08",
    "front": "What did bystander laughter after an insult do?",
    "back": "Made people expect to feel more humiliated",
    "source": "S38"
  },
  {
    "id": "F09",
    "front": "Did audience support lower humiliation?",
    "back": "No. It lowered anger, not reported humiliation",
    "source": "S38"
  },
  {
    "id": "F10",
    "front": "Besides laughter, what else raised humiliation in the scenarios?",
    "back": "Insults to values central to the person",
    "source": "S38"
  },
  {
    "id": "F11",
    "front": "The paradox of humiliation in one line?",
    "back": "Taking in a put-down while judging it unfair",
    "source": "S39"
  },
  {
    "id": "F12",
    "front": "Taken in, not unfair: closest to?",
    "back": "Shame",
    "source": "S39"
  },
  {
    "id": "F13",
    "front": "Unfair, not taken in: closest to?",
    "back": "Anger",
    "source": "S39"
  },
  {
    "id": "F14",
    "front": "What lowered humiliation in one bullying study?",
    "back": "Reacting actively, with a greater sense of control",
    "source": "S39"
  },
  {
    "id": "F15",
    "front": "What do witnesses do to a put-down?",
    "back": "Make it seem more unfair and easier to take in",
    "source": "S39"
  },
  {
    "id": "F16",
    "front": "Leask: what is humiliation as an act?",
    "back": "A demonstrative exercise of power",
    "source": "S35"
  },
  {
    "id": "F17",
    "front": "Four forms of humiliation as an act?",
    "back": "Stripping of status; rejection or exclusion; arbitrariness; injustice without remedy",
    "source": "S35"
  },
  {
    "id": "F18",
    "front": "Shame against humiliation, in blame terms?",
    "back": "Shame: blame on me. Humiliation: blame on them",
    "source": "S36, S35"
  },
  {
    "id": "F19",
    "front": "The three roles of humiliation?",
    "back": "Humiliator, victim, witness, inside a culture",
    "source": "S36"
  },
  {
    "id": "F20",
    "front": "Leask's typical sequence?",
    "back": "Bewildered helplessness; rage and wish for revenge; revolt, resistance or submission",
    "source": "S35"
  },
  {
    "id": "F21",
    "front": "What does taking the blame do, according to Leask?",
    "back": "Makes it feel explicable and controllable, but excuses the humiliator",
    "source": "S35"
  },
  {
    "id": "F22",
    "front": "Mourning against restitution?",
    "back": "Grieve what was lost instead of trying to make it as if it never happened",
    "source": "S35"
  },
  {
    "id": "F23",
    "front": "Condemned isolation?",
    "back": "Feeling locked out of the possibility of human connection",
    "source": "S36"
  },
  {
    "id": "F24",
    "front": "Waging good conflict?",
    "back": "Keeping the energy of anger, dropping the aggression",
    "source": "S36"
  },
  {
    "id": "F25",
    "front": "Growth-fostering relationship?",
    "back": "Mutually empathic, mutually empowering connection",
    "source": "S36"
  },
  {
    "id": "F26",
    "front": "Internalizing against externalizing?",
    "back": "Hiding in shame against retaliating",
    "source": "S36"
  },
  {
    "id": "F27",
    "front": "Neff's three parts of self-compassion?",
    "back": "Self-kindness, mindfulness, shared humanity",
    "source": "S01, S02"
  },
  {
    "id": "F28",
    "front": "The full letter practice in four aims?",
    "back": "The pain is real; it is temporary; I want to help; pain is part of being human",
    "source": "S01"
  },
  {
    "id": "F29",
    "front": "How is the letter read in P1?",
    "back": "Aloud, in a warm, caring and gentle tone of voice",
    "source": "S01"
  },
  {
    "id": "F30",
    "front": "Did more letters bring more change?",
    "back": "No",
    "source": "S01"
  },
  {
    "id": "F31",
    "front": "Short letter against thought record over 14 days?",
    "back": "Equal drops in social anxiety",
    "source": "S02"
  },
  {
    "id": "F32",
    "front": "When were the effects of letter and thought record clearest?",
    "back": "1 and 5 weeks after stopping (medium)",
    "source": "S02"
  },
  {
    "id": "F33",
    "front": "Was the soothing system supported as the route of change?",
    "back": "No; non-specific effects are possible",
    "source": "S02"
  },
  {
    "id": "F34",
    "front": "The five steps of a thought record?",
    "back": "Situation; automatic thought; evidence for; evidence against; alternative",
    "source": "S02, S03"
  },
  {
    "id": "F35",
    "front": "Compassion exercises against other active exercises (56 trials)?",
    "back": "No better; better than waitlist or no treatment",
    "source": "S10"
  },
  {
    "id": "F36",
    "front": "The single session: length and effect?",
    "back": "About 27 minutes; confidence up, d = 0.48",
    "source": "S04"
  },
  {
    "id": "F37",
    "front": "The strategy students picked most?",
    "back": "Noticing the body's response and trusting it will reduce",
    "source": "S04"
  },
  {
    "id": "F38",
    "front": "Socially traumatic event?",
    "back": "A social event with intense anxiety plus perceived ridicule or rejection",
    "source": "S40"
  },
  {
    "id": "F39",
    "front": "Encapsulated belief?",
    "back": "One or two sentences of what the image and old memory mean about me",
    "source": "S40"
  },
  {
    "id": "F40",
    "front": "The three stages of rescripting?",
    "back": "Relive at the old age; watch as today's adult; relive with the adult self stepping in",
    "source": "S40"
  },
  {
    "id": "F41",
    "front": "When does a rescripting session end?",
    "back": "When nothing more needs saying or doing, the younger self has received compassion, and you feel calm and comforted",
    "source": "S40"
  },
  {
    "id": "F42",
    "front": "What are safety behaviours?",
    "back": "Things done to feel safer that keep the fear going",
    "source": "S40, S03"
  },
  {
    "id": "F43",
    "front": "What did waitlist groups do in the programme trial?",
    "back": "Improved a little without practice (SPS d = 0.37)",
    "source": "S03"
  },
  {
    "id": "F44",
    "front": "What can't a self-guided programme do, according to Karyotaki?",
    "back": "Respond to symptom deterioration",
    "source": "S09"
  }
];

export const glossary: GlossaryTerm[] = [
  {
    "term": "Anger without aggression",
    "definition": "Using the energy of anger to name what you need, without attacking",
    "source": "S36",
    "related": "Waging good conflict, P10"
  },
  {
    "term": "Appraisal",
    "definition": "A judgment about a situation that shapes the feeling, for example \"this was unfair\"",
    "source": "S39",
    "related": "Paradox of humiliation"
  },
  {
    "term": "Audience",
    "definition": "The people present when a put-down happens; it raises humiliation",
    "source": "S37, S38, S39",
    "related": "Witness, Laughter"
  },
  {
    "term": "Baseline",
    "definition": "Days with check-ins and no practice, which show your own drift",
    "source": "ENGINE_PATTERNS, S03",
    "related": "Drift, Waitlist"
  },
  {
    "term": "Before-and-after change",
    "definition": "After rating minus before rating in one session",
    "source": "`[AI idea]`",
    "related": "Starting level"
  },
  {
    "term": "Behavioural experiment",
    "definition": "A planned test of a fear: predict, enter without a safety behaviour, compare",
    "source": "S03, S40",
    "related": "Safety behaviours, P7"
  },
  {
    "term": "Belief sentence",
    "definition": "Your encapsulated belief for an old memory, rated 0–10 for how true it feels",
    "source": "S40",
    "related": "Encapsulated belief, P6"
  },
  {
    "term": "Carry-over",
    "definition": "When one practice's effect continues into the days after, mixing with the next practice's numbers",
    "source": "S02",
    "related": "Comparison"
  },
  {
    "term": "Cognitive restructuring",
    "definition": "Finding the automatic thought, weighing the evidence, forming an alternative",
    "source": "S02, S03",
    "related": "Thought record, P3"
  },
  {
    "term": "Comparison run",
    "definition": "The two-week alternation of short letter and thought record, 7 sessions each",
    "source": "`[me]`",
    "related": "Carry-over"
  },
  {
    "term": "Condemned isolation",
    "definition": "Feeling locked out of the possibility of human connection",
    "source": "S36",
    "related": "Growth-fostering relationship"
  },
  {
    "term": "Context tag",
    "definition": "A label on an entry that may explain an odd day: slept badly, stressful day, alcohol, new event, or your own",
    "source": "`[me]`",
    "related": "Theme tag"
  },
  {
    "term": "d (effect size)",
    "definition": "A standard way to state how big a difference is; around 0.2 is small, 0.5 medium, 0.8 large (a common rule of thumb) `[AI idea]`",
    "source": "—",
    "related": "Waitlist"
  },
  {
    "term": "Door",
    "definition": "One of the three entries on Home: Something happened; An old picture came back; Daily check-in",
    "source": "`[me]`",
    "related": "Moment kit"
  },
  {
    "term": "Encapsulated belief",
    "definition": "One or two sentences of what an image and old memory mean about me",
    "source": "S40",
    "related": "Belief sentence"
  },
  {
    "term": "Expectation",
    "definition": "How much you expect a practice to help; may do part of the work",
    "source": "S02",
    "related": "Non-specific effects"
  },
  {
    "term": "Face",
    "definition": "One's social standing in others' eyes",
    "source": "S11",
    "related": "Teasing"
  },
  {
    "term": "Fear of positive evaluation",
    "definition": "Fear of being praised or noticed favourably",
    "source": "S03",
    "related": "Safety behaviours"
  },
  {
    "term": "Fear of self-compassion",
    "definition": "Feeling undeserving or sad when kind to oneself",
    "source": "S02, S01",
    "related": "Self-compassion"
  },
  {
    "term": "Focus moment",
    "definition": "The one moment your daily check-in is about, until you switch",
    "source": "`[me]`",
    "related": "Moment"
  },
  {
    "term": "Growth-fostering relationship",
    "definition": "Mutually empathic, mutually empowering connection",
    "source": "S36",
    "related": "P13"
  },
  {
    "term": "Humiliation (act)",
    "definition": "A demonstrative use of power: status stripped, exclusion, arbitrariness, injustice without remedy",
    "source": "S35",
    "related": "Humiliation (feeling)"
  },
  {
    "term": "Humiliation (feeling)",
    "definition": "The painful feeling of being, or seeing oneself as, unjustly degraded, ridiculed or put down",
    "source": "S38",
    "related": "Shame"
  },
  {
    "term": "Image distress",
    "definition": "How upsetting the memory picture is now, 0–10",
    "source": "S40",
    "related": "P6"
  },
  {
    "term": "Imagery rescripting",
    "definition": "Reliving an old memory and changing its meaning within the image",
    "source": "S40",
    "related": "P6"
  },
  {
    "term": "Internalizing / externalizing",
    "definition": "Hiding in shame / retaliating",
    "source": "S36",
    "related": "Avoidance"
  },
  {
    "term": "Meta-analysis",
    "definition": "A study that combines the results of many trials",
    "source": "S09, S10",
    "related": "—"
  },
  {
    "term": "Moment",
    "definition": "A recent event or an old memory you keep in the app",
    "source": "`[AI idea]`",
    "related": "Focus moment"
  },
  {
    "term": "Mourning",
    "definition": "Grieving what was lost rather than seeking full restitution",
    "source": "S35",
    "related": "P11"
  },
  {
    "term": "Non-specific effects",
    "definition": "Change that comes from things like expecting to improve, not from the practice's own ingredient",
    "source": "S02",
    "related": "Expectation"
  },
  {
    "term": "Off-record markers",
    "definition": "Signals that words aren't meant literally",
    "source": "S11",
    "related": "Teasing"
  },
  {
    "term": "Paradox of humiliation",
    "definition": "Taking in a put-down while judging it unfair",
    "source": "S39",
    "related": "Appraisal"
  },
  {
    "term": "Post-event processing",
    "definition": "Going back over a social event afterwards",
    "source": "S02",
    "related": "Replay"
  },
  {
    "term": "Prototype",
    "definition": "The features of a concept, from central to peripheral",
    "source": "S37",
    "related": "Humiliation"
  },
  {
    "term": "Replay",
    "definition": "How much the moment ran through your mind today, 0–10",
    "source": "S02 `[me]`",
    "related": "Post-event processing"
  },
  {
    "term": "Safety behaviours",
    "definition": "Things done to feel safer that keep the fear going",
    "source": "S40, S03",
    "related": "Behavioural experiment"
  },
  {
    "term": "Self-compassion",
    "definition": "Kindness to oneself, mindfulness, shared humanity",
    "source": "S01, S02",
    "related": "P1, P2"
  },
  {
    "term": "Shame",
    "definition": "The sense of having done wrong, with blame on oneself",
    "source": "S36, S35",
    "related": "Humiliation"
  },
  {
    "term": "Socially traumatic event",
    "definition": "A social event with intense anxiety and perceived ridicule or rejection",
    "source": "S40",
    "related": "Old memory"
  },
  {
    "term": "Soothing system",
    "definition": "A proposed calming system switched on by self-compassion; not supported as the route of change",
    "source": "S02",
    "related": "Self-compassion"
  },
  {
    "term": "Starting level",
    "definition": "The average before rating of a practice",
    "source": "`[AI idea]`",
    "related": "Before-and-after change"
  },
  {
    "term": "Teasing",
    "definition": "A deliberate provocation with playful markers that comments on the target",
    "source": "S11",
    "related": "Off-record markers"
  },
  {
    "term": "Thought record",
    "definition": "The five-step form for cognitive restructuring",
    "source": "S02, S03",
    "related": "P3"
  },
  {
    "term": "Trial registration",
    "definition": "A plan for a study, filed before it runs; without results it is a plan, not a finding",
    "source": "S05",
    "related": "P4"
  },
  {
    "term": "Unguided",
    "definition": "Self-help without a therapist or coach",
    "source": "S03, S09",
    "related": "—"
  },
  {
    "term": "Untested",
    "definition": "A practice built from the ideas in the sources but not tried in a study",
    "source": "`[AI idea]`",
    "related": "P8–P13"
  },
  {
    "term": "Waging good conflict",
    "definition": "Keeping the energy of anger, dropping the aggression",
    "source": "S36",
    "related": "Anger without aggression"
  },
  {
    "term": "Waitlist",
    "definition": "A comparison group that gets the practice later; shows change without practice",
    "source": "S01, S03",
    "related": "Baseline"
  },
  {
    "term": "Witness",
    "definition": "Someone present at a humiliation; raises its weight",
    "source": "S36, S39",
    "related": "Audience"
  }
];

export const reflectionPrompts: Record<string, string> = {
  "C1.1": "Think of your moment. Which markers were there, and which were missing?",
  "C1.2": "Which of the central features of humiliation were in your moment? Which weren't?",
  "C1.3": "Who laughed, and how much do you think that added?",
  "C1.4": "Where in your moment did you take the put-down in, even though you knew it was unfair?",
  "C1.5": "What have you avoided since then? Is there anything on that list you miss?",
  "C2.1": "If you describe your moment as something done to you, what changes in how it reads?",
  "C2.2": "On the blame line from \"all me\" to \"all them\", where is your moment today?",
  "C2.3": "Which part of the sequence do you recognise: the shock, the rage, the choice afterwards?",
  "C2.4": "What does blaming yourself give you? What does it cost?",
  "C2.5": "What did the moment take? What did it leave untouched?",
  "C2.6": "Who is one person you could have an equal relationship with? What would one small step towards them be?",
  "C3.1": "Which is easier for you: writing kindly to yourself, or testing a thought against evidence?",
  "C3.2": "How much do you expect these practices to help? What is that expectation based on?",
  "C3.3": "Which of the three strategies have you used without knowing it?",
  "C3.4": "Is there an old picture that comes back? What sentence does it carry?",
  "C3.5": "If you tried rescripting, which memory would you start with, and why that one?",
  "C3.6": "What is one safety behaviour you use? What do you predict would happen without it?",
  "C3.7": "What would tell you that things were getting worse, and what would you do then?",
  "C3.8": "Which untested practice are you most curious about?",
  "C4.1": "Which of your practices would you expect to show up in same-day numbers, and which not?",
  "C4.2": "Which of these could be misleading you right now?",
  "C4.3": "Look at My effects. What surprises you?"
};

