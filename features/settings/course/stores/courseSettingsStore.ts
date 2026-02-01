import { create } from "zustand";
import { CourseSetting } from "@/features/settings/course/types/courseSettingsTypes";

interface DraftCourseSettings extends CourseSetting {
  hasChanged: boolean
}

interface CourseSettingsStore {
  settings: DraftCourseSettings[];
  original: CourseSetting[];
  
  setFromBackend: (settings: CourseSetting[]) => void;
  updateSetting: (id: string) => void;
  resetDraft: () => void;
}

export const useCourseSettingsStore = create<CourseSettingsStore>((set) => ({
  settings: [],
  original: [],
  
  // Sync both settings and original from backend
  setFromBackend: (settings) =>
    set({
      settings: settings.map((s) => ({ ...s, hasChanged: false })),
      original: [...settings],
    }),
  
  // Toggle a setting in draft and mark as changed
  updateSetting: (id) =>
    set((state) => {
      const updatedSettings = state.settings.map((s) => {
        if (s.id === id) {
          const toggled = !s.isChecked;
          const originalItem = state.original.find((o) => o.id === id);
          const isDifferent = originalItem ? toggled !== originalItem.isChecked : true;
          return { ...s, isChecked: toggled, hasChanged: isDifferent };
        }
        return s;
      });
      return { settings: updatedSettings };
    }),
  
  // Reset draft to original
  resetDraft: () =>
    set((state) => ({
      settings: state.original.map((s) => ({ ...s, hasChanged: false })),
    })),
}));
