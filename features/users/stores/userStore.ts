import { create } from "zustand";
import {
  CurrentUser,
  User,
  UserCourse,
  UserGroup
} from "@/features/users/lib/types/userTypes";

// Define the shape of the state and actions
interface UserStore {
  users: Map<string, User>; // Use a Map for efficient lookups
  userCourses: Map<string, UserCourse[]>;
  userGroups: Map<string, UserGroup[]>;
  
  currentUser: CurrentUser | null;
  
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
  
  setCurrentUser: (user: CurrentUser) => void;
  clearCurrentUser: () => void;
}

// Create a user store
export const useUserStore = create<UserStore>((set, get) => ({
  users: new Map<string, User>(), // The array in state
  userCourses: new Map<string, UserCourse[]>(), // New state
  userGroups: new Map<string, UserGroup[]>(),
  currentUser: null,
  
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
        const merged = { ...user, ...updatedUser };
        state.users.set(userId, merged);
        
        if (state.currentUser?.id === userId) {
          return {
            users: new Map(state.users),
            currentUser: { ...state.currentUser, ...updatedUser }
          };
        }
        return { users: new Map(state.users) };
      }
      return {};
    }),
  
  // Delete a user
  removeUser: (userId) =>
    set((state) => {
      state.users.delete(userId);
      
      const isCurrent = state.currentUser?.id === userId;
      return {
        users: new Map(state.users),
        currentUser: isCurrent ? null : state.currentUser,
      };
    }),
  
  // Create or update one user
  createOrUpdateUser: (user) =>
    set((state) => {
      state.users.set(user.id, {
        ...state.users.get(user.id),
        ...user,
      });
      
      const updatedUser = state.users.get(user.id)!;
      return {
        users: new Map(state.users),
        currentUser:
          state.currentUser?.id === user.id
            ? { ...state.currentUser, ...updatedUser }
            : state.currentUser,
      };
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
      
      let currentUser = state.currentUser;
      if (currentUser) {
        const updated = state.users.get(currentUser.id);
        if (updated) currentUser = { ...currentUser, ...updated };
      }
      
      return {
        users: new Map(state.users),
        currentUser: currentUser,
      };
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
  
  // Set current user
  setCurrentUser: (user) =>
    set((state) => {
      state.users.set(user.id, user);
      return { users: new Map(state.users), currentUser: user };
    }),
  
  // Clear current user
  clearCurrentUser: () => set({ currentUser: null }),
}));
