"use client";

import { useEffect } from "react";
import { toast } from "react-toastify";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toFormData } from "@/features/courses/lib/utils/toFormData";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import {
  Course,
  CourseApiResponse,
  CourseData,
  RawCourseSettings
} from "@/features/courses/lib/types/courseType";
import {
  createCourseService,
  deleteCourseService,
  getAllCoursesService,
  getCourseService,
  updateCourseService,
  updateInCourseSettingsService
} from "@/features/courses/services/courseServices";

function mergeCourseData(
  base: Course,
  updates: Partial<CourseData>
): CourseData {
  return {
    title: updates.title ?? base.title,
    description: updates.description ?? base.description,
    category: updates.category ?? base.category,
    status: updates.status ?? base.status,
    groups: updates.groups ?? base.groups,
    price: updates.price ?? base.price,
    code: updates.code ?? base.code,
    image: updates.image ?? base.image,
    requirements: updates.requirements ?? base.requirements,
    outcomes: updates.outcomes ?? base.outcomes,
  };
}

const defaultRawCourseSettings: RawCourseSettings = {
  introVideo: {
    type: "youtube",
    value: "",
  },
  showInCatalog: true,
  enrollmentRequest: false,
  time: {
    type: "limit",
    days: 30,
  },
  learningPath: "",
  certificateType: "",
};

interface UpdateCourseSettingsProps {
  id: string;
  updatedCourseSettings: RawCourseSettings;
}

const mapApiResponseToCourse = (response: CourseApiResponse): Course => ({
  id: response.id,
  title: response.title,
  description: response.description,
  status: response.status,
  groups: response.groups,
  groupTitles: response.group_titles,
  category: response.category,
  image: response.image,
  slug: response.slug,
  code: response.code,
  price: response.price,
  requirements: response.requirements,
  outcomes: response.outcomes,
  settings: response.settings,
  createdAt: response.created_at,
  updatedAt: response.updated_at,
});

// Query to add a course
export const useAddCourse = () => {
  const addCourse = useCourseStore((state) => state.addCourse);
  const removeCourse = useCourseStore((state) => state.removeCourse);
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (newCourseData: CourseData) => {
      // Convert CourseData to FormData
      const formData = toFormData(newCourseData);
      
      // API call to create a course
      const response = await createCourseService(formData);
      const courseData = response.data;
      
      // Map API response to Course
      return {
        id: courseData.id,
        title: courseData.title,
        slug: courseData.slug,
        groups: courseData.group_titles,
        image: courseData.image,
        description: courseData.description,
        category: courseData.category,
        status: courseData.status,
        price: courseData.price,
        code: courseData.code,
        requirements: courseData.requirements,
        outcomes: courseData.outcomes,
        settings: courseData.settings,
        createdAt: courseData.created_at,
        updatedAt: courseData.updated_at,
      } as Course;
    },
    onMutate: async (newCourseData: CourseData) => {
      await queryClient.cancelQueries({ queryKey: ['courses'] }); // Pause ongoing fetches
      
      const previousCourses = queryClient.getQueryData<Course[]>(['courses']) ?? [];
      
      // Create an optimistic course with a temporary unique ID
      const optimisticId = crypto.randomUUID();
      
      const optimisticCourse: Course = {
        id: optimisticId,
        title: newCourseData.title,
        description: newCourseData.description,
        category: newCourseData.category,
        status: newCourseData.status,
        image: newCourseData.image,
        groupTitles: newCourseData.groups,
        groups: [crypto.randomUUID()],
        slug: "", // unknown at this point
        code: newCourseData.code,
        price: newCourseData.price,
        requirements: newCourseData.requirements,
        outcomes: newCourseData.outcomes,
        settings: defaultRawCourseSettings, // use default raw settings
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Optimistically update React Query cache (array)
      queryClient.setQueryData<Course[]>(['courses'], (oldCourses = []) => [
        ...oldCourses,
        optimisticCourse,
      ]);
      
      // Optimistically update Zustand store
      addCourse(optimisticCourse);
      
      // Return context for rollback
      return { previousCourses, optimisticId };
    },
    onError: (_, __, context) => {
      if (context?.previousCourses) {
        queryClient.setQueryData(['courses'], context.previousCourses); // Roll back on error
      }
      if (context?.optimisticId) {
        removeCourse(context.optimisticId);
      }
    },
    onSuccess: (createdCourse, _, context) => {
      if (!context) return;
      
      // Replace an optimistic course with an actual course in React Query cache
      queryClient.setQueryData<Course[]>(['courses'], (oldCourses = []) => {
        // Remove an optimistic course by temp ID
        const filteredCourses = oldCourses.filter(course => course.id !== context.optimisticId);
        // Add the created course from the backend (with real ID)
        return [...filteredCourses, createdCourse];
      });
      
      // Replace optimistic group in Zustand store
      removeCourse(context.optimisticId);
      addCourse(createdCourse);
    },
  });
};

// Query to update a course
export const useUpdateCourse = () => {
  const updateCourse = useCourseStore((state) => state.updateCourse);
  const getCourseById = useCourseStore((state) => state.getCourseById);
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updatedCourse }: { id: string; updatedCourse: Partial<CourseData> }) => {
      const originalCourse = getCourseById(id);
      if (!originalCourse) throw new Error("Course not found");
      
      const fullCourse = mergeCourseData(originalCourse, updatedCourse);
      
      // Convert CourseData to FormData
      const formData = toFormData(fullCourse);
      
      // Send only the fields that have been updated
      const response = await updateCourseService(id, formData);
      return {
        ...response.data,
        groupTitles: response.data.group_titles,
        createdAt: response.data.created_at,
        updatedAt: response.data.updated_at,
      } as Course;
    },
    onMutate: async ({ id, updatedCourse }) => {
      await queryClient.cancelQueries({ queryKey: ['courses'] });
      const previousCourses = queryClient.getQueryData<Course[]>(['courses']);
      
      queryClient.setQueryData<Course[]>(['courses'], (oldCourses = []) => {
        return oldCourses.map(course =>
          course.id === id ?
            {
              ...course,
              ...updatedCourse
            }
            : course
        );
      });
      
      // Update the store immediately
      updateCourse(id, updatedCourse);
      
      // Return previous data for rollback if needed
      return { previousCourses };
    },
    onError: (_, __, context) => {
      // Rollback to the previous state in case of error
      if (context?.previousCourses) {
        queryClient.setQueryData(['courses'], context.previousCourses);
      }
    },
    onSuccess: (updatedCourseFromServer) => {
      queryClient.setQueryData<Course[]>(['courses'], (oldCourses = []) => {
        // Replace or add an updated course
        const exists = oldCourses.some(group => group.id === updatedCourseFromServer.id);
        
        if (exists) {
          return oldCourses.map(course =>
            course.id === updatedCourseFromServer.id ? updatedCourseFromServer : course
          );
        } else {
          return [...oldCourses, updatedCourseFromServer];
        }
      });
      
      updateCourse(updatedCourseFromServer.id, updatedCourseFromServer);
    },
  });
};

// Query to update in-course settings
export const useUpdateInCourseSettings = () => {
  const updateCourse = useCourseStore((state) => state.updateCourse);
  const getCourseById = useCourseStore((state) => state.getCourseById);
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updatedCourseSettings }: UpdateCourseSettingsProps) => {
      const course = getCourseById(id);
      if (!course) throw new Error("Course not found");
      
      return await updateInCourseSettingsService(id, updatedCourseSettings);
    },
    onMutate: async ({ id, updatedCourseSettings }) => {
      await queryClient.cancelQueries({ queryKey: ["courses"] });
      
      const previousCourses = queryClient.getQueryData<Course[]>(["courses"]);
      
      queryClient.setQueryData<Course[]>(["courses"], (oldCourses = []) =>
        oldCourses.map((course) =>
          course.id === id ? { ...course, settings: { ...course.settings, ...updatedCourseSettings } } : course
        )
      );
      
      const course = getCourseById(id);
      if (!course) throw new Error("Course not found");
      
      updateCourse(id, {
        ...course,
        settings: {
          ...course.settings,
          ...updatedCourseSettings,
        },
      });
      
      return { previousCourses };
    },
    
    onError: (_, __, context) => {
      if (context?.previousCourses) {
        queryClient.setQueryData(["courses"], context.previousCourses);
      }
    },
    
    onSuccess: (response) => {
      const { data: updatedSettings } = response.data;
      
      // Get the current course from the store
      const course = getCourseById(response.id);
      if (!course) return;
      
      const updatedCourse: Course = {
        ...course,
        settings: {
          ...course.settings,
          ...updatedSettings,
        },
        // update updated_at
        updatedAt: new Date().toISOString(),
      };
      
      // Update React Query cache
      queryClient.setQueryData<Course[]>(["courses"], (oldCourses = []) =>
        oldCourses.map((c) => (c.id === updatedCourse.id ? updatedCourse : c))
      );
      
      // Update Zustand store
      updateCourse(updatedCourse.id, updatedCourse);
    },
  });
};

// Query to remove a course
export const useRemoveCourse = () => {
  const removeCourse = useCourseStore((state) => state.removeCourse);
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      await deleteCourseService(id);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['courses'] });
      const previousCourses = queryClient.getQueryData<Course[]>(['courses']);
      
      queryClient.setQueryData<Course[]>(['courses'], (oldCourses = []) =>
        oldCourses.filter((course) => course.id !== id)
      );
      
      removeCourse(id); // Optimistic update the store
      return { previousCourses }; // Save previous data for rollback
    },
    onError: (_, __, context) => {
      if (context?.previousCourses) {
        queryClient.setQueryData(['courses'], context.previousCourses); // Rollback on error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] }); // Ensure server-client sync
      toast.success("Course deleted successfully!");
    },
  });
};

// Query to create or update a single course
export const useCreateOrUpdateCourse = () => {
  const createOrUpdateCourse = useCourseStore((state) => state.createOrUpdateCourse);
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (course: Course) => {
      const formData = toFormData(course);
      
      const isExisting = useCourseStore.getState().courses.has(course.id);
      
      return isExisting
        ? updateCourseService(course.id, formData) // Update if exists
        : createCourseService(formData); // Create otherwise
    },
    onMutate: async (course) => {
      await queryClient.cancelQueries({ queryKey: ['courses'] });
      const previousCourses = queryClient.getQueryData<Course[]>(['courses']);
      
      // Optimistic: light update (optional)
      queryClient.setQueryData<Course[]>(['courses'], (oldCourses = []) => {
        const courseIndex = oldCourses.findIndex((course) => course.id === course.id);
        if (courseIndex !== -1) {
          // Update an existing course
          const updatedCourses = [...oldCourses];
          updatedCourses[courseIndex] = { ...oldCourses[courseIndex], ...course };
          return updatedCourses;
        } else {
          // Create a new course
          return [...oldCourses, course];
        }
      });
      
      // Partial/optimistic update the store
      createOrUpdateCourse(course);
      return { previousCourses };
    },
    onError: (_, __, context) => {
      if (context?.previousCourses) {
        queryClient.setQueryData(['courses'], context.previousCourses);
      }
    },
    onSuccess: (finalCourse) => {
      queryClient.setQueryData<Course[]>(['courses'], (oldCourses = []) => {
        const courseIndex = oldCourses.findIndex((course) => course.id === finalCourse.id);
        if (courseIndex !== -1) {
          const updatedCourses = [...oldCourses];
          updatedCourses[courseIndex] = finalCourse;
          return updatedCourses;
        } else {
          return [...oldCourses, finalCourse];
        }
      });
      
      // Final server response updates the store
      createOrUpdateCourse(finalCourse);
    },
  });
};

// Query to create or update multiple courses
export const useCreateOrUpdateCourses = () => {
  const createOrUpdateCourses = useCourseStore((state) => state.createOrUpdateCourses);
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (courses: Course[]) => {
      const store = useCourseStore.getState();
      
      // Use Promise.all to create/update courses via API
      const apiResponses: CourseApiResponse[] = await Promise.all(
        courses.map(async (course) => {
          const isExisting = store.courses.has(course.id);
          
          const formData = toFormData(course);
          return isExisting ?
            updateCourseService(course.id, formData) :
            createCourseService(formData);
        })
      );
      
      return apiResponses;
    },
    onMutate: async (courses) => {
      await queryClient.cancelQueries({ queryKey: ['courses'] });
      const previousCourses = queryClient.getQueryData<Map<string, Course>>(['courses']);
      
      queryClient.setQueryData<Map<string, Course>>(['courses'], (oldCourses = new Map()) => {
        const updatedCourses = new Map(oldCourses);
        courses.forEach((course) => {
          const existing = updatedCourses.get(course.id);
          updatedCourses.set(course.id, {
            ...existing,
            ...course,
            createdAt: existing?.createdAt ?? new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        });
        return updatedCourses;
      });
      
      // Optimistically update Zustand store
      createOrUpdateCourses(
        courses.map((course) => ({
          ...course,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }))
      );
      
      return { previousCourses };
    },
    onError: (_, __, context) => {
      if (context?.previousCourses) {
        queryClient.setQueryData(['courses'], context.previousCourses);
      }
    },
    onSuccess: (apiResponses) => {
      const normalizedCourses = apiResponses.map(mapApiResponseToCourse);
      
      queryClient.setQueryData<Course[]>(['courses'], (oldCourses = []) => {
        const updated = [...oldCourses];
        normalizedCourses.forEach((course) => {
          const idx = updated.findIndex((c) => c.id === course.id);
          if (idx !== -1) {
            updated[idx] = course;
          } else {
            updated.push(course);
          }
        });
        return updated;
      });
      
      // Update Zustand store with normalized courses
      createOrUpdateCourses(normalizedCourses);
    },
  });
};

// Query to get a single course by id and optionally excludes some fields
export const useGetCourseById = (id: string, options?: { enabled?: boolean }) => {
  const getCourseById = useCourseStore((state) => state.getCourseById);
  const createOrUpdateCourse = useCourseStore((state) => state.createOrUpdateCourse);
  
  const localCourse = getCourseById(id);
  
  const { data: course, isSuccess: isCourseSuccess, refetch } = useQuery({
    queryKey: ["course", id],
    queryFn: async () => await getCourseService(id),
    enabled: options?.enabled ?? true, // Enable or disable query
    staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
    initialData: () => localCourse ? localCourse as unknown as CourseApiResponse : undefined,
    select: data => {
      return {
        id: data.id,
        title: data.title,
        description: data.description,
        category: data.category,
        status: data.status,
        image: data.image,
        groups: data.groups,
        groupTitles: data.group_titles,
        slug: data.slug,
        code: data.code,
        price: data.price,
        requirements: data.requirements,
        outcomes: data.outcomes,
        settings: data.settings,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      } as Course;
    }
  });
  
  useEffect(() => {
    if (isCourseSuccess && course) createOrUpdateCourse(course);
  }, [course, createOrUpdateCourse, isCourseSuccess]);
  
  return { course, isCourseSuccess, refetch };
};

// Query to load courses and optionally excludes some fields
export const useLoadAllCourses = (options?: { enabled?: boolean }) => {
  const loadAllCourses = useCourseStore((state) => state.loadAllCourses);
  const createOrUpdateCourses = useCourseStore((state) => state.createOrUpdateCourses);
  
  const localCourses = loadAllCourses();
  
  const { data: courses, isSuccess: isCoursesSuccess, refetch } = useQuery({
    queryKey: ["courses"],
    queryFn: getAllCoursesService,
    enabled: options?.enabled ?? true, // Enable or disable query
    staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
    initialData: () => localCourses.length > 0 ? localCourses : undefined,
    select: data => {
      return data.map((course: CourseApiResponse): Course => ({
        id: course.id,
        title: course.title,
        description: course.description,
        category: course.category,
        status: course.status,
        image: course.image,
        groups: course.groups,
        groupTitles: course.group_titles,
        slug: course.slug,
        code: course.code,
        price: course.price,
        requirements: course.requirements,
        outcomes: course.outcomes,
        settings: course.settings,
        createdAt: course.created_at,
        updatedAt: course.updated_at,
      }));
    },
  });
  
  useEffect(() => {
    if (isCoursesSuccess && courses) createOrUpdateCourses(courses);
  }, [courses, createOrUpdateCourses, isCoursesSuccess]);
  
  return { courses, isCoursesSuccess, refetch };
};