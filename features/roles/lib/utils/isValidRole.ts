import { Role } from "@/features/roles/lib/types/roleTypes";

export default function isValidRole(role: unknown): role is Role {
  return (
    typeof role === "object" &&
    role !== null &&
    "name" in role &&
    typeof (role as Record<string, unknown>).name === "string"
  );
};
