const generateUniqueFilename = (extension = 'png'): string => {
  const now = new Date();
  const timestamp = now.toISOString().replace(/[:.-]/g, '');
  const randomString = Math.random().toString(36).substring(2, 8);
  return `upload_${timestamp}_${randomString}.${extension}`;
};

export const base64ToFile = (base64String: string, filename?: string): File => {
  const arr = base64String.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);
  if (!mimeMatch) throw new Error("Invalid base64 string");
  
  const mime = mimeMatch[1];
  const extension = mime.split('/')[1] || 'png'; // fallback to png if missing
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  
  const safeFilename = filename || generateUniqueFilename(extension);
  
  return new File([u8arr], safeFilename, { type: mime });
};