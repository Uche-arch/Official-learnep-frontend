import RoleGuard from "@/app/guards/RoleGuard";
import CommunityLayout from "@/features/social_learning/community/CommunityLayout";

export default function Community() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <CommunityLayout />
    </RoleGuard>
  );
}
