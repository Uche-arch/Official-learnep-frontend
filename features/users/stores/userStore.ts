import { create } from "zustand";
import {
  User,
  UserCourse,
  UserGroup
} from "@/features/users/lib/types/userTypes";

// Define the shape of the state and actions
interface UserStore {
  users: Map<string, User>; // Use a Map for efficient lookups
  userCourses: Map<string, UserCourse[]>;
  userGroups: Map<string, UserGroup[]>;
  
  // Actions for the User
  addUser: (newUser: User) => void;
  updateUser: (userId: string, updatedUser: Partial<User>) => void;
  removeUser: (userId: string) => void;
  createOrUpdateUser: (user: User) => void; // Create or update a single user
  createOrUpdateUsers: (users: User[]) => void; // Create or update multiple users
  getUserById: (userId: string) => User | undefined; // Get a single user by ID
  loadAllUsers: () => User[]; // Load all users
  
  setUserCourses: (userId: string, courses: UserCourse[]) => void;
  getUserCourses: (userId: string) => UserCourse[] | undefined;
  
  setUserGroups: (userId: string, groups: UserGroup[]) => void;
  getUserGroups: (userId: string) =>  UserGroup[] | undefined;
}

// Create a user store
export const useUserStore = create<UserStore>((set, get) => ({
  users: new Map<string, User>(), // The array in state
  userCourses: new Map<string, UserCourse[]>(), // New state
  userGroups: new Map<string, UserGroup[]>(),
  
  // Adding a new user
  addUser: (newUser) =>
    set((state) => {
      state.users.set(newUser.id, newUser);
      return { users: new Map(state.users) };
    }),
  
  // Update a user
  updateUser: (userId, updatedUser) =>
    set((state) => {
      const user = state.users.get(userId);
      if (user) {
        state.users.set(userId, { ...user, ...updatedUser });
      }
      return { users: state.users };
    }),
  
  // Delete a user
  removeUser: (userId) =>
    set((state) => {
      state.users.delete(userId);
      return { users: state.users };
    }),
  
  // Create or update one user
  createOrUpdateUser: (user) =>
    set((state) => {
      state.users.set(user.id, {
        ...state.users.get(user.id),
        ...user,
      });
      return { users: state.users };
    }),
  
  // Create or update users
  createOrUpdateUsers: (users) =>
    set((state) => {
      users.forEach((user) => {
        state.users.set(user.id, {
          ...state.users.get(user.id),
          ...user,
        });
      });
      return { users: state.users };
    }),
  
  // Get one user by ID
  getUserById: (userId) => {
    const state = get();
    return state.users.get(userId);
  },
  
  // Get all users
  loadAllUsers: () => {
    const state = get();
    return Array.from(state.users.values());
  },
  
  // Set courses for a user
  setUserCourses: (userId, courses) =>
    set((state) => {
      const updatedCoursesMap = new Map(state.userCourses);
      updatedCoursesMap.set(userId, courses);
      return { userCourses: updatedCoursesMap };
    }),
  
  // Get courses for a user
  getUserCourses: (userId) => get().userCourses.get(userId) ?? [],
  
  // Set groups for a user
  setUserGroups: (userId, groups) =>
    set((state) => {
      const updatedGroups = new Map(state.userGroups);
      updatedGroups.set(userId, groups);
      return { userGroups: updatedGroups };
    }),
  
  // Get groups for a user
  getUserGroups: (userId) => get().userGroups.get(userId) ?? [],
  
}));
