export class TextUtils {
  static textToHuman = (text: string) => {
    //capitalizes it and removes the underscore
    let f = text.charAt(0).toUpperCase() + text.slice(1).replace('_', ' ');
    //check if all of the letters are uppercase
    const isUpper = f.split('').every((c) => c === c.toUpperCase());
    //if they are, lowercase everything but the first letter
    if (isUpper) {
      f = f.charAt(0) + f.slice(1).toLowerCase();
    }
    return f;
  };
}

export const formatDate = (date) => {
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseDate = (dateStr) => {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day); // JS months are 0-based
};
