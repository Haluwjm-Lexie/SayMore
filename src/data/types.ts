export type RoleLevel = 'zero' | 'beginner' | 'intermediate' | 'advanced';
export type RoleStyle =
  | 'kid'
  | 'animal'
  | 'examiner'
  | 'coach'
  | 'slang'
  | 'sassy'
  | 'friendly'
  | 'assistant';

export interface Role {
  id: string;
  code: string;
  name: string;
  shortName: string;
  tags: string[];
  intro: string;
  level: RoleLevel;
  levelLabel: string;
  accent: 'en-US' | 'en-GB' | 'en-AU';
  accentLabel: string;
  isPro: boolean;
  emoji: string;
  cardGradient: string;
  accentColor: string;
  openingLine: string;
  persona: string;
  style: RoleStyle;
  category: 'kid' | 'exam' | 'work' | 'interest' | 'assistant';
  categoryLabel: string;
  maxWords: number;
}
