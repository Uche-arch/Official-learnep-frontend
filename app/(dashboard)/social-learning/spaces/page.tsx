import RoleGuard from "@/app/guards/RoleGuard";
import SpaceLayout from "@/features/social_learning/spaces/SpaceLayout";

export default function Spaces() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <SpaceLayout />
    </RoleGuard>
  );
}
