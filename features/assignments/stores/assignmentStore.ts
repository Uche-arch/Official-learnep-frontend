import { create } from "zustand";
import { Assignment } from "@/features/assignments/lib/types/assignmentTypes";

// Define the shape of the state and actions
interface AssignmentStore {
  assignments: Map<string, Assignment>;
  
  // Actions for the Assignment
  addAssignment: (newAssignment: Assignment) => void;
  updateAssignment: (assignmentId: string, updatedAssignment: Partial<Assignment>) => void;
  removeAssignment: (assignmentId: string) => void;
  createOrUpdateAssignment: (assignment: Assignment) => void;
  createOrUpdateAssignments: (assignments: Assignment[]) => void;
  getAssignmentById: (assignmentId: string) => Assignment | undefined;
  loadAllAssignments: () => Assignment[];
}

// Create an assignment store
export const useAssignmentStore = create<AssignmentStore>((set, get) => ({
  assignments: new Map<string, Assignment>(),
  
  // Adding a new assignment
  addAssignment: (newAssignment) =>
    set((state) => {
      const updated = new Map(state.assignments);
      updated.set(String(newAssignment.id), newAssignment);
      return { assignments: updated };
    }),
  
  // Update an assignment
  updateAssignment: (assignmentId, updatedAssignment) =>
    set((state) => {
      const updated = new Map(state.assignments);
      const existing = updated.get(String(assignmentId));
      if (existing) {
        updated.set(String(assignmentId), { ...existing, ...updatedAssignment });
      }
      return { assignments: updated };
    }),
  
  // Delete a assignment
  removeAssignment: (assignmentId) =>
    set((state) => {
      const updated = new Map(state.assignments);
      updated.delete(assignmentId);
      return { assignments: updated };
    }),
  
  // Create or update one assignment
  createOrUpdateAssignment: (assignment) =>
    set((state) => {
      const updated = new Map(state.assignments);
      const existing = updated.get(assignment.id) ?? {};
      updated.set(String(assignment.id), { ...existing, ...assignment });
      return { assignments: updated };
    }),
  
  // Create or update assignments
  createOrUpdateAssignments: (assignments) =>
    set((state) => {
      const updated = new Map(state.assignments);
      assignments.forEach((assignment) => {
        const existing = updated.get(assignment.id) ?? {};
        updated.set(String(assignment.id), { ...existing, ...assignment });
      });
      return { assignments: updated };
    }),
  
  // Get one Assignment by ID
  getAssignmentById: (assignmentId) => {
    return get().assignments.get(String(assignmentId));
  },
  
  // Get all Assignments
  loadAllAssignments: () => {
    return Array.from(get().assignments.values());
  },
}));