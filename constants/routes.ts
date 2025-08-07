type QueryParams = Record<
    string,
    string | number | boolean | (string | number | boolean)[] | undefined | null
>;

function buildQueryParams<T extends QueryParams>(params?: T): string {
    if (!params) return "";
    const query = new URLSearchParams();

    for (const key in params) {
        const value = params[key];
        if (value === undefined || value === null) continue;

        if (Array.isArray(value)) {
            for (const item of value) {
                query.append(key, String(item));
            }
        } else {
            query.append(key, String(value));
        }
    }

    const queryString = query.toString();
    return queryString ? `?${queryString}` : "";
}

function buildRoute(
    path: string,
    options?: { query?: QueryParams; hash?: string }
): string {
    const query = buildQueryParams(options?.query);
    const hash = options?.hash ? `#${options.hash}` : "";
    return `${path}${query}${hash}`;
}

export const ROUTES = {
    ORGANIZATION: {
        CREATE: '/organization/create',
        ONBOARD: '/organization/new/onboard',
    },
    AUTH: {
        SIGNIN: "/auth/signin",
        SIGNUP: "/auth/signup",
        FORGOT_PASSWORD: "/auth/forgot-password",
        RESET_PASSWORD: "/auth/reset-password",
        NEW_PASSWORD: "/auth/new-password",
    },
    DASHBOARD: {
        HOME: '/',
        GROUPS: {
            LIST_GROUPS: '/groups',
            NEW_GROUP: '/groups/new-group',
            EDIT_GROUP: (
                id: string | number,
            )=> buildRoute(`/groups/${id}/edit-group`),
        },
        USERS: {
            LIST_USERS: '/users',
            NEW_USER: '/users/new-user',
            EDIT_USER: (
                id: string | number,
            )=> buildRoute(`/users/${id}/edit-user`),
            MULTIPLE_USERS: '/users/multiple-users',
            ROLES_AND_PERMISSIONS: '/users/roles',
            EDIT_ROLES_AND_PERMISSIONS: (
                id: string | number,
                options?: { query?: Record<string, string | number | boolean | undefined | null>; hash?: string }
            )=> buildRoute(`/users/roles/${id}/edit-role`, options),
            SINGLE_USER: (
                id: string | number,
                options?: { query?: Record<string, string | number | boolean | undefined | null>; hash?: string }
            ) => buildRoute(`/users/${id}`, options),
        },
        ACTIVITIES: {
            COURSES: {
                LIST_COURSES: '/activities/courses',
                NEW_COURSE: '/activities/courses/new-course',
                VIEW_COURSE: (
                    id: string | number,
                )=> buildRoute(`/activities/courses/${id}`,),
                VIEW_MY_COURSES_COURSE: (
                    id: string | number,
                )=> buildRoute(`/activities/courses/my-courses/${id}`,),
                VIEW_CATALOG_COURSE: (
                    id: string | number,
                )=> buildRoute(`/activities/courses/catalog/${id}`,),
                VIEW_LEARNING_PATH_COURSE: (
                    id: string | number,
                )=> buildRoute(`/activities/courses/learning-path/${id}`,),
                CREATE_COURSE_CONTENT: (
                    id: string | number,
                    options?: { query?: Record<string, string | number | boolean | undefined | null>; hash?: string }
                ) => buildRoute(`/activities/courses/${id}/content`, options),
            },
            ASSIGNMENTS: {
                LIST_ASSIGNMENTS: '/activities/assignments',
                NEW_ASSIGNMENT: '/activities/assignments/new-assignment',
                CREATE_ASSIGNMENT_QUESTION: (
                    id: string | number,
                    options?: { query?: Record<string, string | number | boolean | undefined | null>; hash?: string }
                )=> buildRoute(`/activities/assignments/${id}/question`, options),
            },
            QUIZ: {
                LIST_QUIZ: '/activities/quizzes',
                NEW_QUIZ: '/activities/quizzes/new-quiz',
                VIEW_QUIZ: (
                    id: string | number,
                )=> buildRoute(`/activities/quizzes/${id}`,),
                CREATE_QUIZ_CONTENT: (
                    id: string | number,
                    options?: { query?: { type?: QuizType, questionId?: string, }; hash?: string }
                )=> buildRoute(`/activities/quizzes/${id}/content`, options),
            },
            SURVEY: {
                LIST_SURVEY: '/activities/surveys',
                NEW_SURVEY: '/activities/surveys/new-survey',
                VIEW_SURVEY: (
                    id: string | number,
                ) => buildRoute(`/activities/surveys/${id}`,),
                CREATE_SURVEY_CONTENT: (
                    id: string | number,
                    options?: { query?: { type?: SurveyType, questionId?: string, }; hash?: string }
                )=> buildRoute(`/activities/surveys/${id}/content`, options),
            },
            SESSIONS: {
                LIST_SESSIONS: '/activities/sessions',
                CREATE_SESSION: (
                    options?: { query?: { type?: SessionType, sessionId?: string }; hash?: string }
                ) => buildRoute(`/activities/sessions/create-session`, options),
                VIEW_SESSION: (
                    id: string | number,
                )=> buildRoute(`/activities/sessions/${id}`),
            },
        },
        SOCIAL_LEARNING: {
            COMMUNITY: '/social-learning/community',
            SPACES: (
                options?: { query?: { gid?: string }; hash?: string }
            ) => buildRoute(`/social-learning/spaces`, options),
            CHAT: '/social-learning/chat',
        },
        REPORT: {
            ORGANIZATION: '/reports/organization',
            GROUPS: {
                LIST_GROUPS: '/reports/groups',
                VIEW_GROUP: (
                    id: string | number,
                ) => buildRoute(`/reports/groups/${id}`),
            },
            USERS: {
                LIST_USERS: '/reports/users',
                VIEW_USERS: (
                    id: string | number,
                )=> buildRoute(`/reports/users/${id}`),
            },
            COURSES: {
                LIST_COURSES: '/reports/courses',
                VIEW_COURSE: (
                    id: string | number,
                )=> buildRoute(`/reports/courses/${id}`),
            },
            ACTIVITIES: '/reports/activities',
            TIMELINE: '/reports/timeline',
        },
        SETTINGS: '/dashboard/settings',
        CUSTOMIZE: '/dashboard/customize',
    },
    CONTACT_US: "",
    TERMS_AND_CONDITIONS: "",
    ERROR: "*",
}