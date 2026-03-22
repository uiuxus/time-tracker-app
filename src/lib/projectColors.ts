const PROJECT_COLOR_MAP: Record<string, string> = {
  Internal: "bg-blue-100 text-blue-800",
  Acme: "bg-purple-100 text-purple-800",
  ClientB: "bg-green-100 text-green-800",
  Break: "bg-gray-100 text-gray-600",
};

const DEFAULT_COLOR = "bg-slate-100 text-slate-700";

export function getProjectColor(project: string): string {
  return PROJECT_COLOR_MAP[project] ?? DEFAULT_COLOR;
}
