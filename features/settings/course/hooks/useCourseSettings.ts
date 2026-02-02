import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CourseSetting,
  RawCourseSetting,
  CourseSettingsApiResponse
} from "@/features/settings/course/types/courseSettingsTypes";
import {
  getCourseSettingsService,
  updateCourseSettingsService
} from "@/features/settings/course/services/courseSettingsServices";
import { mapApiToFrontend } from "@/features/settings/course/utils/courseSettingsMapper";
import { useCourseSettingsStore} from "@/features/settings/course/stores/courseSettingsStore";

export const useLoadCourseSettings = (options?: { enabled?: boolean} ) => {
  const setFromBackend = useCourseSettingsStore(((state) => state.setFromBackend));
  
  const { data: backendSettings, isSuccess, refetch } = useQuery({
    queryKey: ["courseSettings"],
    queryFn: async () => {
      const response = await getCourseSettingsService();
      return response.data;
    },
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    select: mapApiToFrontend,
  });
  
  useEffect(() => {
    if (isSuccess && backendSettings) {
      setFromBackend(backendSettings);
    }
  }, [backendSettings, isSuccess, setFromBackend]);
  
  return { backendSettings, isSuccess, refetch };
};

export const useSaveCourseSettings = () => {
  const queryClient = useQueryClient();
  const settings = useCourseSettingsStore((state) => state.settings)
  const setFromBackend = useCourseSettingsStore(((state) => state.setFromBackend));
  
  return useMutation<
    CourseSettingsApiResponse[],
    Error,
    RawCourseSetting[],
    { previousCache?: CourseSetting[] }
  >({
    mutationFn: async (payload: RawCourseSetting[]) => {
      const response = await updateCourseSettingsService(payload);
      return response.data;
    },
    
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["courseSettings"] });
      
      const previousCache =
        queryClient.getQueryData<CourseSetting[]>(["courseSettings"]);
      
      queryClient.setQueryData<CourseSetting[]>(["courseSettings"], settings);
      
      return { previousCache };
    },
    
    onError: (_err, _payload, context) => {
      if (context?.previousCache) {
        queryClient.setQueryData(["courseSettings"], context.previousCache);
        setFromBackend(context.previousCache);
      }
    },
    
    onSuccess: (serverData) => {
      const mapped = mapApiToFrontend(serverData);
      
      queryClient.setQueryData<CourseSetting[]>(["courseSettings"], mapped);
      setFromBackend(mapped);
    },
  })
};
