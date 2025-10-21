"use client";

import React, { lazy, Suspense, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { useSessionStore } from "@/features/sessions/stores/sessionStore";
import { showToast } from "@/lib/managers/toastManager";
import { useGetSessionById } from "@/features/sessions/hooks/useSession";
import { isValidSessionType } from "@/features/sessions/lib/utils/typeGuards";
import { deserializeSessionData } from "@/features/sessions/lib/utils/serializeSessionData";
import { SessionFormProps, SessionType } from "@/features/sessions/lib/types/sessionTypes";
import CreateSession from "@/features/sessions/ui/pages/CreateSession";

// Lazy load form components
const AddOnlineSessionForm = lazy(() =>
  import("@/features/sessions/forms/AddOnlineSessionForm")
) as React.LazyExoticComponent<React.FC<SessionFormProps>>;

const AddOnlineSessionExtForm = lazy(() =>
  import("@/features/sessions/forms/AddOnlineSessionExtForm")
) as React.LazyExoticComponent<React.FC<SessionFormProps>>;

const AddInPersonSessionForm = lazy(() =>
  import("@/features/sessions/forms/AddInPersonSessionForm")
) as React.LazyExoticComponent<React.FC<SessionFormProps>>;

const componentMap: Record<SessionType, React.LazyExoticComponent<React.FC<SessionFormProps>>> = {
  [SessionType.OnlineSession]: AddOnlineSessionForm,
  [SessionType.OnlineSessionExt]: AddOnlineSessionExtForm,
  [SessionType.InPersonSession]: AddInPersonSessionForm,
};

export default function CreateSessionLayout() {
  const searchParams = useSearchParams();
  const type = searchParams.get("type");
  const sessionId = searchParams.get("sessionId");
  
  const router = useRouter();
  
  const isValidType = useMemo(() => type && isValidSessionType(type), [type]);
  const Component = isValidType ? componentMap[type as SessionType] : undefined;
  
  const { refetch } = useGetSessionById(sessionId!, { enabled: !!sessionId });
  
  const getSessionById = useSessionStore((state) => state.getSessionById);
  
  const session = getSessionById(sessionId!);
  
  // Refetch the data on page reload in edit mode
  useEffect(() => {
    if (sessionId && !session) refetch();
  }, [sessionId, session, refetch]);
  
  const sessionToEdit = session ? deserializeSessionData(session) : undefined;
  
  useEffect(() => {
    if (type && (!isValidType || !Component)) {
      showToast("Unsupported session type.", { type: "warning", autoClose: 3000 });
      router.replace(ROUTES.DASHBOARD.ACTIVITIES.SESSIONS.CREATE_SESSION());
    }
  }, [type, isValidType, Component, router]);
  
  // No query param or unknown component: fall back to CreateSession Component
  if (!type || !Component) {
    return <CreateSession />
  }
  
  return (
    <Suspense fallback={<div className="text-center">Loading form...</div>}>
      <Component initialState={sessionToEdit} />
    </Suspense>
  );
}
