export const activityResultSources = [
  { key: "sinad.handwashing.lastResult", title: "غسل اليدين" },
  { key: "sinad.teeth.lastResult", title: "غسل الأسنان" },
  { key: "sinad.schoolBag.lastResult", title: "ترتيب الحقيبة المدرسية" },
  { key: "sinad.alf.lastResult", title: "حرف الألف" },
  { key: "sinad.alf.ba.lastResult", title: "حرف الباء" },
  { key: "sinad.arabic.meem.lastResult", title: "حرف الميم" },
  { key: "sinad.arabic.seen.lastResult", title: "حرف السين" },
  { key: "sinad.math.one.lastResult", title: "رقم ١" },
  { key: "sinad.math.two.lastResult", title: "رقم ٢" },
  { key: "sinad.math.three.lastResult", title: "رقم ٣" },
] as const;

export type ActivityResult = {
  key: string;
  title: string;
  stars: number;
  totalSteps: number;
  completedAt: string;
};

export function readActivityResults(): ActivityResult[] {
  return activityResultSources.flatMap((source) => {
    try {
      const raw = localStorage.getItem(source.key);
      if (!raw) return [];
      const value = JSON.parse(raw) as {
        stars?: unknown;
        totalSteps?: unknown;
        completedAt?: unknown;
      };
      if (
        typeof value.stars !== "number" ||
        typeof value.completedAt !== "string" ||
        Number.isNaN(Date.parse(value.completedAt))
      ) return [];
      return [{
        key: source.key,
        title: source.title,
        stars: value.stars,
        totalSteps: typeof value.totalSteps === "number" ? value.totalSteps : 0,
        completedAt: new Date(value.completedAt).toISOString(),
      }];
    } catch {
      return [];
    }
  }).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}
