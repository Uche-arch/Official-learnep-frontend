import { ROLES, PERMISSIONS } from "@/lib/constants/permissions";

export type SubMenu = {
  id: string;
  name: string;
  path: string;
  roles: string[];
  permissions: string[];
};

export const subMenus: Record<string, SubMenu[]> = {
  home: [
    {
      id: "dashboard",
      name: "Dashboard",
      path: "/",
      roles: [ROLES.ADMIN, ROLES.INSTRUCTOR, ROLES.LEARNER],
      permissions: [],
    },
  ],
  groups: [
    {
      id: "groups",
      name: "Groups",
      path: "/groups",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
  ],
  users: [
    {
      id: "users",
      name: "Users",
      path: "/users",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
    {
      id: "rolesPermissions",
      name: "Roles & Permissions",
      path: "/users/roles",
      roles: ['admin'],
      permissions: [PERMISSIONS.MANAGE_USERS]
    },
  ],
  activities: [
    {
      id: "courses",
      name: "Courses",
      path: "/activities/courses",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
    {
      id: "assignments",
      name: "Assignments",
      path: "/activities/assignments",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
    {
      id: "quizzes",
      name: "Quizzes",
      path: "/activities/quizzes",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
    {
      id: "surveys",
      name: "Surveys",
      path: "/activities/surveys",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
    {
      id: "sessions",
      name: "Sessions",
      path: "/activities/sessions",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
  ],
  socialLearning: [
    {
      id: "community",
      name: "Community",
      path: "/social-learning/community",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
    {
      id: "spaces",
      name: "Spaces",
      path: "/social-learning/spaces",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
    {
      id: "chat",
      name: "Chat",
      path: "/social-learning/chat",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
  ],
  reports: [
    {
      id: "organization",
      name: "Organization",
      path: "/reports/organization",
      roles: ['admin'],
      permissions: [],
    },
    {
      id: "groups",
      name: "Groups",
      path: "/reports/groups",
      roles: ['admin', 'instructor'],
      permissions: [],
    },
    {
      id: "users",
      name: "Users",
      path: "/reports/users",
      roles: ['admin'],
      permissions: [],
    },
    {
      id: "courses",
      name: "Courses",
      path: "/reports/courses",
      roles: ['admin', 'instructor'],
      permissions: [],
    },
    {
      id: "activities",
      name: "Activities",
      path: "/reports/activities",
      roles: ['admin'],
      permissions: [],
    },
    {
      id: "timeline",
      name: "Timeline",
      path: "/reports/timeline",
      roles: ['admin'],
      permissions: [],
    },
  ],
  settings: [
    {
      id: "profile",
      name: "Profile",
      path: "/settings/profile",
      roles: ['admin', 'instructor', 'learner'],
      permissions: []
    },
    {
      id: "organization",
      name: "Organization",
      path: "/settings/organization",
      roles: ['admin'],
      permissions: []
    },
    {
      id: "course",
      name: "Course",
      path: "/settings/course",
      roles: ['admin', 'instructor'],
      permissions: []
    },
    {
      id: "gamification",
      name: "Gamification",
      path: "/settings/gamification",
      roles: ['admin'],
      permissions: []
    },
    {
      id: "integration",
      name: "Integration",
      path: "/settings/integration",
      roles: ['admin'],
      permissions: []
    },
    {
      id: "security",
      name: "Security",
      path: "/settings/security",
      roles: ['admin'],
      permissions: []
    },
    {
      id: "billing",
      name: "Billing",
      path: "/settings/billing",
      roles: ['admin'],
      permissions: []
    },
  ],
};
