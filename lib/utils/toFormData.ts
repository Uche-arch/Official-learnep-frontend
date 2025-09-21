import { base64ToFile } from "@/lib/utils/convertImageToFile";
import { GroupData } from "@/features/groups/lib/types/groupTypes";

export function toFormData(group: GroupData) {
  const fd = new FormData();
  
  fd.append('title', group.title);
  fd.append('description', group.description);
  fd.append('status', group.status);
  fd.append('code', group.code);
  
  if (group.image) {
    if (typeof group.image === 'string') {
      if (group.image.startsWith('data:')) {
        // Convert base64 string to File, then append
        const file = base64ToFile(group.image);
        if (file) {
          fd.append('image', file);
        }
      } else if (group.image.trim() !== '') {
        // If it's a non-empty URL string, append as a field (optional, depending on backend)
        fd.append('imageUrl', group.image);
      }
    } else if (group.image instanceof File) {
      fd.append('image', group.image);
    }
    // else ignore if image is invalid (e.g. empty object)
  }
  
  return fd;
}