"use client";

import { useMemo } from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { accessControl } from "@/features/auth/lib/accessControl";
import SignInMethod from "@/features/settings/profile/ui/SignInMethod";
import Notifications from "@/features/settings/profile/ui/Notifications";
import ProfileSettings from "@/features/settings/profile/ProfileSettings";
import TimezoneAndLocation from "@/features/settings/profile/ui/TimezoneAndLocation";

export default function ProfileSettingsLayout() {
  const { user, viewAsRole } = useAuthData();
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  const everyone = accessControl(["admin", 'instructor', 'learner'], [], viewAsRole, permissions);
  
  return (
    <>
      {everyone &&
        (
          <>
            <ProfileSettings />
            <SignInMethod />
            <TimezoneAndLocation />
            <Notifications />
          </>
        )
      }
    </>
  );
}
