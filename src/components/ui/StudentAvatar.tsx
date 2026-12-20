import type { DemoStudent } from "../../types/ui";

interface StudentAvatarProps {
  student: DemoStudent;
  size?: "large" | "medium";
}

export function StudentAvatar({ student, size = "large" }: StudentAvatarProps) {
  return (
    <span className={`student-avatar student-avatar--${student.avatarTone} student-avatar--${size}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" role="presentation">
        <circle cx="50" cy="50" r="47" className="student-avatar__background" />
        <path d="M19 88c4-20 16-29 31-29s27 9 31 29" className="student-avatar__body" />
        <path d="M30 42c0-19 9-29 21-29s21 10 21 29c0 15-9 27-21 27S30 57 30 42Z" className="student-avatar__face" />
        <path d="M29 39c1-18 10-27 23-27 12 0 20 9 20 25-6-1-11-5-15-11-6 8-16 12-28 13Z" className="student-avatar__hair" />
        <circle cx="42" cy="44" r="2.4" className="student-avatar__detail" />
        <circle cx="59" cy="44" r="2.4" className="student-avatar__detail" />
        <path d="M44 54c4 4 8 4 12 0" className="student-avatar__smile" />
      </svg>
    </span>
  );
}
