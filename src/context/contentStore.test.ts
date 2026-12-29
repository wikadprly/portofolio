import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getSiteContent } from '@/api/admin'
import { defaultContent } from '@/data/content'
import { getContentSnapshot, loadContent } from '@/context/contentStore'

vi.mock('@/api/admin', () => ({
  getSiteContent: vi.fn(),
}))

describe('contentStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('tidak memanggil API saat modul diimpor', () => {
    expect(getSiteContent).not.toHaveBeenCalled()
    expect(getContentSnapshot().content).toBe(defaultContent)
  })

  it('menyelaraskan education dari API saat berhasil memuat', async () => {
    vi.mocked(getSiteContent).mockResolvedValue({
      education: [{ period: '2023', institution: 'PNS', program: 'D3 TI' } as never],
    })

    await loadContent()

    expect(getContentSnapshot().content.education[0]).toEqual({
      period: '2023',
      degree: 'D3 TI',
      institution: 'PNS',
      location: '',
    })
    expect(getContentSnapshot().error).toBeNull()
    expect(getContentSnapshot().loading).toBe(false)
  })

  it('mempertahankan konten terakhir saat API gagal', async () => {
    vi.mocked(getSiteContent).mockResolvedValueOnce({ profile: { ...defaultContent.profile, name: 'Wika Baru' } })
    await loadContent()

    vi.mocked(getSiteContent).mockRejectedValueOnce(new Error('offline'))
    await loadContent()

    expect(getContentSnapshot().content.profile.name).toBe('Wika Baru')
    expect(getContentSnapshot().error).toBe('offline')
  })
})
