export type AdultRole = "admin" | "teacher" | "parent";

export type DemoScreen =
  | "adult-login"
  | "student-picker"
  | "student-unlock"
  | "student-home"
  | "adult-dashboard";

export interface DemoStudent {
  id: string;
  displayName: string;
  gradeLabel: string;
  avatarTone: "mint" | "blue";
}
