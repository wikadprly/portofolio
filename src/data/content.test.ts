import { describe, expect, it } from 'vitest'
import { normalizeContent } from '@/data/content'

describe('normalizeContent', () => {
  it('memetakan field program dari API ke degree dan mengisi location', () => {
    const result = normalizeContent({
      education: [{ period: '2023 — Sekarang', institution: 'Politeknik Negeri Semarang', program: 'D3 Teknik Informatika' } as never],
    })

    expect(result.education[0]).toEqual({
      period: '2023 — Sekarang',
      degree: 'D3 Teknik Informatika',
      institution: 'Politeknik Negeri Semarang',
      location: '',
    })
  })

  it('memakai defaultContent saat konten kosong', () => {
    expect(normalizeContent(null).projects.length).toBeGreaterThan(0)
  })
})
