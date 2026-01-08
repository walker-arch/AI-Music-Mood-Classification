export const generateSlug = (name: string) => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[\s\W-]+/g, '-') // Replace spaces and non-word chars with hyphen
        .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};