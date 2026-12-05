import {
  Bot,
  CalendarDays,
  FileText,
  HelpCircle,
  Layers,
  LayoutDashboard,
  ListChecks,
  Settings,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  description: string;
  Icon: LucideIcon;
  text: string; // icon/text colour class
  bg: string; // soft background class
};

export const HOME: NavItem = {
  href: "/dashboard",
  label: "Home",
  description: "Your study overview.",
  Icon: LayoutDashboard,
  text: "text-primary",
  bg: "bg-surface-2",
};

export const TOOLS: NavItem[] = [
  {
    href: "/teacher",
    label: "AI Teacher",
    description: "Learn any topic step by step, like a patient tutor.",
    Icon: Bot,
    text: "text-teacher",
    bg: "bg-teacher-soft",
  },
  {
    href: "/doubts",
    label: "Doubt Solver",
    description: "Stuck on a question? Get a clear, simple answer.",
    Icon: HelpCircle,
    text: "text-doubt",
    bg: "bg-doubt-soft",
  },
  {
    href: "/notes",
    label: "Notes",
    description: "Turn any chapter into short, neat revision notes.",
    Icon: FileText,
    text: "text-notes",
    bg: "bg-notes-soft",
  },
  {
    href: "/quiz",
    label: "Quiz",
    description: "Practise with questions and find your weak topics.",
    Icon: ListChecks,
    text: "text-quiz",
    bg: "bg-quiz-soft",
  },
  {
    href: "/flashcards",
    label: "Flashcards",
    description: "Revise key ideas with smart spaced repetition.",
    Icon: Layers,
    text: "text-cards",
    bg: "bg-cards-soft",
  },
  {
    href: "/planner",
    label: "Planner",
    description: "Plan your study week and stay on track.",
    Icon: CalendarDays,
    text: "text-planner",
    bg: "bg-planner-soft",
  },
];

export const EXTRA: NavItem[] = [
  {
    href: "/progress",
    label: "Progress",
    description: "Streaks, badges and how you're improving.",
    Icon: TrendingUp,
    text: "text-primary",
    bg: "bg-surface-2",
  },
  {
    href: "/settings",
    label: "Settings",
    description: "Your class, language and account.",
    Icon: Settings,
    text: "text-primary",
    bg: "bg-surface-2",
  },
];

export const ALL_NAV: NavItem[] = [HOME, ...TOOLS, ...EXTRA];

export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  ml: "Malayalam",
  hi: "Hindi",
};