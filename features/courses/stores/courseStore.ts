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
      state.courses.set(newCourse.id, newCourse);
      return { courses: new Map(state.courses) };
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
      state.courses.delete(courseId);
      return { courses: state.courses };
    }),
  
  // Create or update one course
  createOrUpdateCourse: (course) =>
    set((state) => {
      state.courses.set(course.id, {
        ...state.courses.get(course.id),
        ...course,
      });
      return { courses: state.courses };
    }),
  
  // Create or update courses
  createOrUpdateCourses: (courses) =>
    set((state) => {
      courses.forEach((course) => {
        state.courses.set(course.id, {
          ...state.courses.get(course.id),
          ...course,
        });
      });
      return { courses: state.courses };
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