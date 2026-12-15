const MAX_SLUG_LENGTH = 50

/** "My Careers!" → "my-careers". Returns '' when nothing usable is left. */
export const slugify = (text: string): string =>
    text
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, MAX_SLUG_LENGTH)
        .replace(/-+$/, '')
