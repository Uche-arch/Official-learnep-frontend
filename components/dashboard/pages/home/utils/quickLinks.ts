import { ROUTES } from "@/lib/constants/routes";

type LinkItem = {
  id: number;
  path: string;
  name: string;
  roles: string[];
  permissions: string[];
};

export const quickLinks: LinkItem[] = [
  {
    id: 1,
    path: ROUTES.DASHBOARD.GROUPS.NEW_GROUP,
    name: "New Group",
    roles: ["admin"],
    permissions: [],
  },
  {
    id: 2,
    path: ROUTES.DASHBOARD.USERS.NEW_USER,
    name: "New User",
    roles: ["admin"],
    permissions: [],
  },
  {
    id: 3,
    path: ROUTES.DASHBOARD.ACTIVITIES.COURSES.NEW_COURSE,
    name: "New Course",
    roles: ["admin", "instructor"],
    permissions: [],
  },
  {
    id: 4,
    path: ROUTES.DASHBOARD.ACTIVITIES.SESSIONS.CREATE_SESSION(),
    name: "New Live Session",
    roles: ["admin", "instructor"],
    permissions: [],
  },
  {
    id: 5,
    path: ROUTES.DASHBOARD.ACTIVITIES.QUIZ.NEW_QUIZ,
    name: "New Quiz",
    roles: ["admin", "instructor"],
    permissions: [],
  },
  {
    id: 6,
    path: ROUTES.DASHBOARD.REPORT.ORGANIZATION,
    name: "Reports",
    roles: ["admin"],
    permissions: [],
  },
  {
    id: 7,
    path: ROUTES.DASHBOARD.SETTINGS.ORGANIZATION,
    name: "Portal Customization",
    roles: ["admin"],
    permissions: [],
  },
];