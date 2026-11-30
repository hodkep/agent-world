import { describe, expect, it } from 'vitest'
import { canOpen, safeName, uniqueName } from './downloads'

describe('the name a download is saved under', () => {
  it('keeps an ordinary name', () => {
    expect(safeName('pune-district-report.xlsx')).toBe('pune-district-report.xlsx')
    expect(safeName('Report 2026 (final).pdf')).toBe('Report 2026 (final).pdf')
  })
  it('drops any folder the page put in front of it', () => {
    expect(safeName('../../etc/passwd')).toBe('passwd')
    expect(safeName('a/b/c.csv')).toBe('c.csv')
    expect(safeName('C:\\Users\\x\\evil.xlsx')).toBe('evil.xlsx')
  })
  it('never makes a hidden file, and drops control characters', () => {
    expect(safeName('.bashrc')).toBe('bashrc')
    expect(safeName('..hidden.txt')).toBe('hidden.txt')
    expect(safeName('a\u0000b\nc.txt')).toBe('abc.txt')
  })
  it('names an empty one "download" and keeps a long one short, with its ending', () => {
    expect(safeName('')).toBe('download')
    expect(safeName('///')).toBe('download')
    const long = safeName(`${'a'.repeat(300)}.xlsx`)
    expect(long.length).toBeLessThanOrEqual(120)
    expect(long.endsWith('.xlsx')).toBe(true)
  })
})

describe('a name that is taken', () => {
  it('gets a number before its ending, and never replaces a file', () => {
    const taken = new Set(['a.xlsx', 'a (1).xlsx', 'b'])
    expect(uniqueName('a.xlsx', (n) => taken.has(n))).toBe('a (2).xlsx')
    expect(uniqueName('c.xlsx', (n) => taken.has(n))).toBe('c.xlsx')
    expect(uniqueName('b', (n) => taken.has(n))).toBe('b (1)')
  })
})

describe('which downloads can be opened from the app', () => {
  it('opens documents, data and pictures', () => {
    for (const n of ['a.xlsx', 'a.CSV', 'a.pdf', 'a.png', 'a.docx', 'a.zip']) expect(canOpen(n), n).toBe(true)
  })
  it('does not open what can run code, whatever its case, and not a file with no ending', () => {
    for (const n of ['a.app', 'a.APP', 'a.sh', 'a.command', 'a.pkg', 'a.dmg', 'a.exe', 'a.bat', 'a.jar', 'a.scpt', 'a.webloc', 'a.py', 'README', 'a.html', 'a.svg', 'a.xlsm', 'a.docm', 'a.hta', 'a.jnlp', 'a.deb', 'a.sh.']) expect(canOpen(n), n).toBe(false)
  })
})

describe('a name that tries to look like another file', () => {
  it('loses the characters that flip the direction of the text', () => {
    expect(safeName('invoice\u202Egnp.exe')).toBe('invoicegnp.exe')
    expect(safeName('a\u2066b\u2069.pdf')).toBe('ab.pdf')
  })
})
