export const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isStrongPassword = (password: string) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/.test(password);

export const wordCount = (text: string) =>
  text.trim().split(/\s+/).length;

export const validateUsernameUnique = async (username: string): Promise<boolean> => {
  const res = await fetch(`/api/check-username?username=${username}`);
  const data = await res.json();
  return data.isAvailable;
};