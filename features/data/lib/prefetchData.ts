import { cookies } from "next/headers";
import { jwtDecode } from "jwt-decode";
import { QueryClient } from "@tanstack/react-query";
import { getUsers } from "@/features/data/lib/getUsers";
import { getRoles } from "@/features/data/lib/getRoles";
import { getGroups } from "@/features/data/lib/getGroups";
import { getQuizzes } from "@/features/data/lib/getQuizzes";
import { getSurveys } from "@/features/data/lib/getSurveys";
import { getCourses } from "@/features/data/lib/getCourses";
import { getSessions } from "@/features/data/lib/getSessions";
import { getAssignments } from "@/features/data/lib/getAssignments";
import { getPermissions } from "@/features/data/lib/getPermissions";
import { getCurrentUser } from "@/features/data/lib/getCurrentUser";
import { getCurrentOrganization } from "@/features/data/lib/getCurrentOrganization";

const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = jwtDecode(token);
    return decoded.exp ? decoded.exp < Date.now() / 1000 : false;
  } catch {
    return true;
  }
};

export async function prefetchData() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access")?.value ?? null;
  
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 15,
        gcTime: 1000 * 60 * 20,
      },
    },
  });
  
  if (!accessToken || isTokenExpired(accessToken)) {
    return { queryClient };
  }
  
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ["currentUser"],
      queryFn: () => getCurrentUser(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["currentOrganization"],
      queryFn: () => getCurrentOrganization(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["roles"],
      queryFn: () => getRoles(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["permissions"],
      queryFn: () => getPermissions(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["users"],
      queryFn: () => getUsers(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["groups"],
      queryFn: () => getGroups(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["courses"],
      queryFn: () => getCourses(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["quizzes"],
      queryFn: () => getQuizzes(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["surveys"],
      queryFn: () => getSurveys(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["sessions"],
      queryFn: () => getSessions(accessToken),
    }),
    queryClient.prefetchQuery({
      queryKey: ["assignments"],
      queryFn: () => getAssignments(accessToken),
    }),
  ]);
  
  return { queryClient, accessToken };
}