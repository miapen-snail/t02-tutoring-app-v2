// Your mission, in one file. This is the first place to personalize: who the
// app is for, what they're learning, what the practice looks like, and which
// features (src/features/) are turned on. Nothing here needs a restart beyond
// the usual dev-server reload.

export type Level = "beginner" | "intermediate" | "advanced";
export type QuestionType = "multiple_choice" | "fill_in" | "short_answer" | "scenario" | "flashcard";
export type MaterialKind = "text" | "photo" | "pdf";
export type FeedbackTone = "encouraging" | "direct" | "playful";
/** "quiz": the question form. "game": the team's game from src/features/game/team/ (multiple choice only). */
export type PracticeMode = "quiz" | "game";

export interface MissionConfig {
  appName: string;
  tagline: string;
  learner: { name: string; persona: string; goal: string }; // screen 1
  topic: string;
  level: Level; // screen 1
  material: { kinds: MaterialKind[]; prompt: string; examples: string }; // screen 2
  practice: { questionTypes: QuestionType[]; count: number; mode?: PracticeMode }; // screen 3
  feedback: { tone: FeedbackTone }; // screen 4
  features: string[]; // ids from src/features
  theme: { accent: string; headingFont?: string };
}

export const mission: MissionConfig = {
  appName: "FracKick",
  tagline: "Kick the ball at the right fraction and score goals.",
  learner: {
    name: "Leo",
    persona: "a 9-year-old 4th grader who loves soccer and gets frustrated when math feels like homework",
    goal: "get better at math and score goals",
  },
  topic: "fractions",
  level: "beginner",
  material: {
    kinds: ["text", "photo", "pdf"],
    prompt: "Show me what you're working on",
    examples: "Snap Leo's fractions worksheet from school ⚽",
  },
  practice: {
    questionTypes: ["multiple_choice"],
    count: 5,
    mode: "game", // "game" turns screen 3 into the team's game: see src/features/game/README.md
  },
  feedback: { tone: "playful" },
  features: ["read-aloud"],
  theme: { accent: "#F5A623" },
};
