import type { ComponentType, ElementType } from "react";

export interface TextTypeProps {
  text: string | string[];
  as?: ElementType;
  typingSpeed?: number;
  initialDelay?: number;
  pauseDuration?: number;
  deletingSpeed?: number;
  deleteMode?: "backspace" | "select";
  loop?: boolean;
  className?: string;
  showCursor?: boolean;
  hideCursorWhileTyping?: boolean;
  hideCursorOnComplete?: boolean;
  cursorStyle?: "character" | "bar" | "block" | "underscore";
  cursorCharacter?: string;
  cursorColor?: string;
  cursorClassName?: string;
  cursorBlinkDuration?: number;
  cursorGlide?: boolean;
  typeEffect?: "none" | "fade" | "blur" | "rise";
  mistakes?: number;
  prefix?: string;
  prefixColor?: string;
  textColors?: string[];
  variableSpeed?: { min: number; max: number };
  onSentenceComplete?: (sentence: string, index: number) => void;
  startOnVisible?: boolean;
  reverseMode?: boolean;
  [key: string]: unknown;
}

declare const TextType: ComponentType<TextTypeProps>;
export default TextType;
