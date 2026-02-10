// ─── Viewport Presets ──────────────────────────────────────────────────

export interface ViewportPreset {
  label: string;
  width: number | null; // null = 100% (responsive)
  icon?: string;
}

export const VIEWPORT_PRESETS: ViewportPreset[] = [
  { label: "Desktop", width: null },
  { label: "Tablet", width: 768 },
  { label: "Mobile", width: 375 },
];
