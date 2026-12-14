// Sources and measures from CONTENT_PART2.md.
import type { SourceRef, MeasureDef } from './content.types';

export const sources: SourceRef[] = [
  {
    "tag": "S01",
    "short": "Swee et al. 2023",
    "full": "Swee, M. B., Klein, K., Murray, S., & Heimberg, R. G. (2023). A brief self-compassionate letter-writing intervention for individuals with high shame. *Mindfulness*, 14, 854–867. doi:10.1007/s12671-023-02097-5",
    "use": "The full letter protocol (P1) and its effect on shame"
  },
  {
    "tag": "S02",
    "short": "Stevenson et al. 2019",
    "full": "Stevenson, J., Mattiske, J. K., & Nixon, R. D. V. (2019). The effect of a brief online self-compassion versus cognitive restructuring intervention on trait social anxiety. *Behaviour Research and Therapy*, 123, 103492. doi:10.1016/j.brat.2019.103492",
    "use": "Short letter (P2) against thought record (P3); why they may work"
  },
  {
    "tag": "S03",
    "short": "Kählke et al. 2019",
    "full": "Kählke, F., Berger, T., Schulz, A., Baumeister, H., Berking, M., Auerbach, R. P., Bruffaerts, R., Cuijpers, P., Kessler, R. C., & Ebert, D. D. (2019). Efficacy of an unguided internet-based self-help intervention for social anxiety disorder in university students: A randomized controlled trial. *International Journal of Methods in Psychiatric Research*, 28, e1766. doi:10.1002/mpr.1766",
    "use": "An unguided programme; behavioural experiments (P7); drop-off"
  },
  {
    "tag": "S04",
    "short": "Ghosh et al. 2023",
    "full": "Ghosh, Cohen, Jans, Busch, McDanal, Yang, Cooper, & Schleider (2023). Project Engage: a digital single-session intervention for fear of negative evaluation among college students. *JMIR Mental Health*, 10, e48926. doi:10.2196/48926",
    "use": "The seven-part single session (P5); the root of P8"
  },
  {
    "tag": "S05",
    "short": "Mazzucchelli 2022 (registration)",
    "full": "Mazzucchelli, T. (principal investigator) (2022). Effect of self-compassionate writing on perceptions of negative events in a community sample of adults. ANZCTR ACTRN12622001098729",
    "use": "A registered plan without results; template for P4"
  },
  {
    "tag": "S07",
    "short": "Burnham & Kocovski 2024",
    "full": "Burnham & Kocovski (2024). Coping with past social stress: comparing brief self-compassion, cognitive reappraisal and control writing exercises. *Mindfulness*, 15(1), 203–216. doi:10.1007/s12671-023-02268-4",
    "use": "Not read; text not available"
  },
  {
    "tag": "S08",
    "short": "Borghouts et al. 2021",
    "full": "Borghouts, Eikey, Mark, De Leon, Schueller, Schneider, Stadnick, Zheng, Mukamel, & Sorkin (2021). Barriers to and facilitators of user engagement with digital mental health interventions: Systematic review. *Journal of Medical Internet Research*, 23(3), e24387. doi:10.2196/24387",
    "use": "What stops people and what keeps them going"
  },
  {
    "tag": "S09",
    "short": "Karyotaki et al. 2018",
    "full": "Karyotaki, Kemmeren, Riper, et al. (2018). Is self-guided internet-based cognitive behavioural therapy (iCBT) harmful? An individual participant data meta-analysis. *Psychological Medicine*, 2456–2466. doi:10.1017/S0033291718000648",
    "use": "How often people get worse with self-help; the trend line"
  },
  {
    "tag": "S10",
    "short": "Han & Kim 2023",
    "full": "Han & Kim (2023). Effects of self-compassion interventions on reducing depressive symptoms, anxiety, and stress: A meta-analysis. *Mindfulness*. doi:10.1007/s12671-023-02148-x",
    "use": "How big compassion effects are, and against what"
  },
  {
    "tag": "S11",
    "short": "Keltner et al. 2001",
    "full": "Keltner, Capps, Kring, Young, & Heerey (2001). Just teasing: A conceptual analysis and empirical review. *Psychological Bulletin*, 127(2), from p. 229. doi:10.1037/0033-2909.127.2.229",
    "use": "What teasing is; markers"
  },
  {
    "tag": "S12",
    "short": "Torres & Bergner 2010",
    "full": "Torres & Bergner (2010). Humiliation: Its nature and consequences. *Journal of the American Academy of Psychiatry and the Law*, 38(2), 195–204",
    "use": "Not read; text not available"
  },
  {
    "tag": "S35",
    "short": "Leask 2013",
    "full": "Leask, P. (2013). Losing trust in the world: Humiliation and its consequences. *Psychodynamic Practice*, 19(2), 129–142",
    "use": "Humiliation as an act; the sequence; mourning and trust"
  },
  {
    "tag": "S36",
    "short": "Hartling & Lindner 2016",
    "full": "Hartling, L. M., & Lindner, E. G. (2016). Healing humiliation: From reaction to creative action. *Journal of Counseling & Development*, 94, 383–390",
    "use": "Shame against humiliation; Stacy; anger without aggression"
  },
  {
    "tag": "S37",
    "short": "Elshout et al. 2017",
    "full": "Elshout, Nelissen, & van Beest (2017). Conceptualising humiliation. *Cognition and Emotion*, 31(8), 1581–1594. doi:10.1080/02699931.2016.1249462",
    "use": "The prototype; avoidance over revenge"
  },
  {
    "tag": "S38",
    "short": "Mann et al. 2017",
    "full": "Mann, Feddes, Leiser, Doosje, & Fischer (2017). When is humiliation more intense? The role of audience laughter and threats to the self. *Frontiers in Psychology*, 8, 495",
    "use": "Laughter and support"
  },
  {
    "tag": "S39",
    "short": "Borrego-Ruiz & Fernández 2024",
    "full": "Borrego-Ruiz, A., & Fernández, S. (2024). Humiliation and its relationship with bullying victimization: A narrative review. *Psychology, Society & Education*, 16(2), 42–51",
    "use": "Appraisals, witnesses, agency; the concept map"
  },
  {
    "tag": "S40",
    "short": "Wild & Clark 2011",
    "full": "Wild, J., & Clark, D. M. (2011). Imagery rescripting of early traumatic memories in social phobia. *Cognitive and Behavioral Practice*, 18, 433–443",
    "use": "Old pictures and rescripting (P6); Rob, Megan, the girl at the wall"
  },
  {
    "tag": "S46",
    "short": "Herman 1992",
    "full": "Herman, J. (1992/1997). *Trauma and Recovery*. Basic Books",
    "use": "Recovery stages, from the index only; unverified"
  }
];

export const measureList: MeasureDef[] = [
  {
    "id": "sting",
    "question": "How much does it still sting?",
    "low": "no sting",
    "high": "the most sting"
  },
  {
    "id": "steadiness",
    "question": "How steady do I feel right now?",
    "low": "shaken",
    "high": "steady"
  },
  {
    "id": "next_step",
    "question": "Do I know what I can do next, including nothing?",
    "low": "no idea",
    "high": "completely clear"
  },
  {
    "id": "replay",
    "question": "How much did the moment replay in my mind today?",
    "low": "not at all",
    "high": "almost all day"
  },
  {
    "id": "self_blame",
    "question": "How much do I blame myself for what happened?",
    "low": "not at all",
    "high": "completely"
  },
  {
    "id": "anger",
    "question": "How angry am I about it right now?",
    "low": "not at all",
    "high": "furious"
  },
  {
    "id": "urge_hide",
    "question": "How much do I want to avoid those people or places?",
    "low": "not at all",
    "high": "completely"
  },
  {
    "id": "belief",
    "question": "How true does my belief sentence feel now?",
    "low": "not true",
    "high": "completely true"
  },
  {
    "id": "image_distress",
    "question": "How upsetting is the memory picture now?",
    "low": "not at all",
    "high": "extremely"
  },
  {
    "id": "expectation",
    "question": "How much do I expect this practice to help me?",
    "low": "not at all",
    "high": "very much"
  }
];

export const journalStarters: string[] = [
  "What's on my mind about it today?",
  "What I didn't say, and what I'd say now.",
  "What I'd tell a friend in my place.",
  "Where I felt it in my body today.",
  "Something that went better than I expected.",
  "What I'm still angry about, and what I need."
];

