import RoleGuard from "@/app/guards/RoleGuard";
import ChatLayout from "@/features/social_learning/chat/ChatLayout";

export default function Chat() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <ChatLayout />
    </RoleGuard>
  );
}
