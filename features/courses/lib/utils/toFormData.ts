import { base64ToFile } from "@/lib/utils/convertImageToFile";
import { CourseData } from "@/features/courses/lib/types/courseType";

export const toFormData = (course: CourseData): FormData => {
  const fd = new FormData();
  
  fd.append('title', course.title);
  fd.append('description', course.description);
  fd.append('status', course.status);
  fd.append('category', course.category);
  fd.append('code', course.code);
  fd.append("price", course.price.toString());
  
  course.groups.forEach((groupId) => {
    fd.append('groups[]', groupId);
  });
  
  fd.append('requirements', JSON.stringify(course.requirements));
  fd.append('outcomes', JSON.stringify(course.outcomes));
  
  if (course.image) {
    if (typeof course.image === 'string') {
      if (course.image.startsWith('data:')) {
        // Convert base64 string to File, then append
        const file = base64ToFile(course.image);
        
        if (file) {
          fd.append('image', file);
        }
      } else if (course.image.trim() !== '') {
        // If it's a non-empty URL string, append as a field (optional, depending on backend)
        fd.append('imageUrl', course.image);
      }
    } else if (course.image instanceof File) {
      fd.append('image', course.image);
    }
    // else ignore if image is invalid (e.g. empty object)
  }
  
  return fd;
};