"use client";

import React from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { DataContext } from "@/features/data/context/DataContext";
import { useLoadAllUsers } from "@/features/users/hooks/useUsers";
import { useLoadAllGroups } from "@/features/groups/hooks/useGroup";
import { useLoadAllQuizzes } from "@/features/quizzes/hooks/useQuiz";
import { useLoadAllCourses } from "@/features/courses/hooks/useCourse";
import { useLoadAllSurveys } from "@/features/surveys/hooks/useSurvey";
import { useLoadAllSessions } from "@/features/sessions/hooks/useSession";
import { useLoadAllAssignments } from "@/features/assignments/hooks/useAssignment";
import { useLoadCourseSettings } from "@/features/settings/course/hooks/useCourseSettings";
import { useLoadSecuritySettings } from "@/features/settings/security/hooks/useSecuritySettings";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuthData();
  
  useLoadAllUsers({ enabled: isAdmin });
  useLoadAllGroups({ enabled: isAuthenticated });
  useLoadAllCourses({ enabled: isAuthenticated });
  useLoadAllQuizzes({ enabled: isAuthenticated });
  useLoadAllSurveys({ enabled: isAuthenticated });
  useLoadAllSessions({ enabled: isAuthenticated });
  useLoadAllAssignments({ enabled: isAuthenticated });
  useLoadCourseSettings({ enabled: isAuthenticated });
  useLoadSecuritySettings({ enabled: isAuthenticated });
  
  return (
    <DataContext.Provider value={null}>
      {children}
    </DataContext.Provider>
  );
}
