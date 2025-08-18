const rolePriority: Record<string, number> = {
  admin: 1,
  instructor: 2,
  learner: 3,
};

export default function sortByRoleHierarchy(a: string, b: string){
  const aRank = rolePriority[a.toLowerCase()] ?? Infinity;
  const bRank = rolePriority[b.toLowerCase()] ?? Infinity;
  return aRank - bRank;
};
