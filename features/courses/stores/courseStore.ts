import { create } from "zustand";
import { Course } from "@/features/courses/lib/types/courseType";

// Define the shape of the state and actions
interface CourseStore {
  courses: Map<string, Course>; // Use a Map for efficient lookups
  
  // Actions for the course
  addCourse: (newCourse: Course) => void;
  updateCourse: (courseId: string, updatedCourse: Partial<Course>) => void;
  removeCourse: (courseId: string) => void;
  createOrUpdateCourse: (course: Course) => void;
  createOrUpdateCourses: (courses: Course[]) => void;
  getCourseById: (courseId: string) => Course | undefined;
  loadAllCourses: () => Course[];
}

// Course a Course store
export const useCourseStore = create<CourseStore>((set, get) => ({
  courses: new Map<string, Course>(),
  
  // Adding a new course
  addCourse: (newCourse) =>
    set((state) => {
      const updated = new Map(state.courses);
      state.courses.set(newCourse.id, newCourse);
      return { courses: updated };
    }),
  
  // Update a course
  updateCourse: (courseId, updatedCourse) =>
    set((state) => {
      const updated = new Map(state.courses);
      const existing = updated.get(courseId);
      if (existing) {
        updated.set(courseId, { ...existing, ...updatedCourse });
      }
      return { courses: updated };
    }),
  
  // Delete a course
  removeCourse: (courseId) =>
    set((state) => {
      const updated = new Map(state.courses);
      updated.delete(courseId);
      return { courses: updated };
    }),
  
  // Create or update one course
  createOrUpdateCourse: (course) =>
    set((state) => {
      const updated = new Map(state.courses);
      const existing = updated.get(course.id) ?? {};
      updated.set(course.id, { ...existing, ...course });
      return { courses: updated };
    }),
  
  // Create or update courses
  createOrUpdateCourses: (courses) =>
    set((state) => {
      const updated = new Map(state.courses);
      courses.forEach((course) => {
        const existing = updated.get(course.id) ?? {};
        updated.set(course.id, { ...existing, ...course });
      });
      return { courses: updated };
    }),
  
  // Get one course by ID
  getCourseById: (courseId) => {
    const state = get();
    return state.courses.get(courseId);
  },
  
  // Get all courses
  loadAllCourses: () => {
    const state = get();
    return Array.from(state.courses.values());
  },
}));