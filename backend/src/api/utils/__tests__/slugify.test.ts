import { slugify } from '../slugify'

// A pure function: same input → same output, no database, no mocks. The easiest kind of test.
describe('slugify', () => {
    it.each([
        ['My Careers', 'my-careers'],
        ['  Spaces   everywhere  ', 'spaces-everywhere'],
        ['Join Us!!! (2026)', 'join-us-2026'],
        ['Café Résumé', 'cafe-resume'],
        ['already-a-slug', 'already-a-slug'],
        ['UPPER_case_Words', 'upper-case-words']
    ])('turns %p into %p', (input, expected) => {
        expect(slugify(input)).toBe(expected)
    })

    it('returns an empty string when nothing usable is left', () => {
        expect(slugify('!!!')).toBe('')
        expect(slugify('')).toBe('')
    })

    it('caps the slug at 50 characters without a trailing dash', () => {
        const slug = slugify(`${'a'.repeat(49)} b`)
        expect(slug.length).toBeLessThanOrEqual(50)
        expect(slug.endsWith('-')).toBe(false)
    })
})
