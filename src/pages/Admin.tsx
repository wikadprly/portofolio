import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  changePassword,
  clearToken,
  getAdminContent,
  getSession,
  getToken,
  login,
  saveContent,
  setToken,
} from '@/api/admin'
import { Button } from '@/components/Button'
import { Eyebrow } from '@/components/Eyebrow'
import { Title } from '@/components/Title'
import { useSiteContent } from '@/context/useSiteContent'
import { normalizeContent } from '@/data/content'
import { ICON_NAMES, PROJECT_TONES } from '@/types'
import type { IconName, ProjectTone, SiteContent } from '@/types'
import { downloadPortfolioPdf } from '@/utils/portfolioPdf'

const validateDraft = (value: SiteContent): string | null => {
  if (!value.profile.name.trim()) return 'Nama profil wajib diisi.'
  const ids = value.projects.map(project => project.id.trim())
  if (ids.some(id => !id)) return 'ID proyek wajib diisi.'
  if (new Set(ids).size !== ids.length) return 'ID proyek harus unik.'
  if (value.projects.some(project => !(PROJECT_TONES as readonly string[]).includes(project.tone))) {
    return 'Tone proyek tidak valid.'
  }
  if (value.skillGroups.some(group => !(ICON_NAMES as readonly string[]).includes(group.icon))) {
    return 'Icon grup keahlian tidak valid.'
  }
  return null
}

const sections = [
  { key: 'profile', label: 'Profil' },
  { key: 'pageMeta', label: 'Metadata halaman' },
  { key: 'education', label: 'Pendidikan' },
  { key: 'projects', label: 'Proyek' },
  { key: 'skillGroups', label: 'Keahlian' },
  { key: 'certifications', label: 'Sertifikasi' },
  { key: 'workExperience', label: 'Pengalaman kerja' },
  { key: 'organizationalExperience', label: 'Pengalaman organisasi' },
] as const satisfies ReadonlyArray<{ key: keyof SiteContent; label: string }>

type SectionKey = (typeof sections)[number]['key']


export function Admin() {
  const { content, refresh } = useSiteContent()
  const [token, setTokenState] = useState<string | null>(() => getToken())
  const [checking, setChecking] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [draft, setDraft] = useState<SiteContent | null>(null)
  const [section, setSection] = useState<SectionKey>('profile')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    let active = true
    if (!token) {
      const timer = setTimeout(() => {
        if (!active) return
        setChecking(false)
        setAuthorized(false)
      }, 0)
      return () => {
        active = false
        clearTimeout(timer)
      }
    }

    getSession(token)
      .then(() => {
        if (active) {
          setAuthorized(true)
          setError('')
        }
      })
      .catch(() => {
        if (!active) return
        clearToken()
        setTokenState(null)
        setAuthorized(false)
        setError('Sesi berakhir. Silakan masuk lagi.')
      })
      .finally(() => {
        if (active) setChecking(false)
      })

    return () => {
      active = false
    }
  }, [token])

  useEffect(() => {
    if (!authorized || !token) return
    let active = true

    getAdminContent(token)
      .then((data) => {
        if (!active || !data.content) return
        setDraft(normalizeContent(data.content))
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Konten gagal dimuat.')
      })

    return () => {
      active = false
    }
  }, [authorized, token])

  const activeSection = sections.find(item => item.key === section) ?? sections[0]

  const setSectionValue = (key: SectionKey, value: SiteContent[SectionKey]) => {
    setDraft(current => (current ? ({ ...current, [key]: value } as SiteContent) : current))
  }

  const updateProfile = (field: keyof SiteContent['profile'], value: string) => {
    if (!draft) return
    setSectionValue('profile', { ...draft.profile, [field]: value })
  }

  const updateEducation = (index: number, field: keyof SiteContent['education'][number], value: string) => {
    if (!draft) return
    setSectionValue('education', draft.education.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const updateProject = (
    index: number,
    field: keyof SiteContent['projects'][number],
    value: string | string[] | SiteContent['projects'][number]['screenshots'] | SiteContent['projects'][number]['links'],
  ) => {
    if (!draft) return
    setSectionValue('projects', draft.projects.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const updateExperience = (key: 'workExperience' | 'organizationalExperience', index: number, field: keyof SiteContent['workExperience'][number], value: string) => {
    if (!draft) return
    setSectionValue(key, draft[key].map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const updateSkillGroup = (index: number, field: keyof SiteContent['skillGroups'][number], value: string | string[]) => {
    if (!draft) return
    setSectionValue('skillGroups', draft.skillGroups.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const updateCertification = (index: number, field: keyof SiteContent['certifications'][number], value: string | string[] | undefined) => {
    if (!draft) return
    setSectionValue('certifications', draft.certifications.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const updatePageMeta = (path: string, field: 'title' | 'description', value: string) => {
    if (!draft) return
    setSectionValue('pageMeta', { ...draft.pageMeta, [path]: { ...(draft.pageMeta[path] ?? { title: '', description: '' }), [field]: value } })
  }

  const renderSectionEditor = () => {
    if (!draft) return <p className="admin-loading">Memuat konten...</p>

    if (section === 'profile') {
      const p = draft.profile
      const fields: Array<[keyof SiteContent['profile'], string]> = [
        ['name', 'Nama'],
        ['role', 'Peran'],
        ['tagline', 'Tagline'],
        ['email', 'Email'],
        ['origin', 'Asal'],
        ['studyLocation', 'Domisili kuliah'],
        ['cvUrl', 'URL CV'],
        ['github', 'GitHub'],
        ['linkedin', 'LinkedIn'],
        ['instagram', 'Instagram'],
        ['instagramHandle', 'Handle Instagram'],
      ]
      return <div className="admin-fields">{fields.map(([field, label]) => (
        <label key={field}>{label}<input value={p[field]} onChange={e => updateProfile(field, e.target.value)} /></label>
      ))}</div>
    }

    if (section === 'pageMeta') {
      return <div className="admin-stack">{Object.entries(draft.pageMeta).map(([path, meta]) => (
        <article key={path} className="admin-card">
          <h3>{path}</h3>
          <label>Judul<input value={meta.title} onChange={e => updatePageMeta(path, 'title', e.target.value)} /></label>
          <label>Deskripsi<textarea value={meta.description} onChange={e => updatePageMeta(path, 'description', e.target.value)} rows={3} /></label>
        </article>
      ))}</div>
    }

    if (section === 'education') {
      return <div className="admin-stack">
        {draft.education.map((item, index) => (
          <article key={index} className="admin-card">
            <div className="admin-card-head"><h3>Pendidikan {index + 1}</h3><button type="button" className="admin-remove" onClick={() => setSectionValue('education', draft.education.filter((_, i) => i !== index))}>Hapus</button></div>
            <label>Periode<input value={item.period} onChange={e => updateEducation(index, 'period', e.target.value)} /></label>
            <label>Program<input value={item.degree} onChange={e => updateEducation(index, 'degree', e.target.value)} /></label>
            <label>Institusi<input value={item.institution} onChange={e => updateEducation(index, 'institution', e.target.value)} /></label>
            <label>Lokasi<input value={item.location} onChange={e => updateEducation(index, 'location', e.target.value)} /></label>
          </article>
        ))}
        <button type="button" className="admin-add" onClick={() => setSectionValue('education', [...draft.education, { period: '', degree: '', institution: '', location: '' }])}>+ Tambah pendidikan</button>
      </div>
    }

    if (section === 'projects') {
      return <div className="admin-stack">
        {draft.projects.map((item, index) => (
          <article key={index} className="admin-card">
            <div className="admin-card-head"><h3>Proyek {index + 1}</h3><button type="button" className="admin-remove" onClick={() => setSectionValue('projects', draft.projects.filter((_, i) => i !== index))}>Hapus</button></div>
            <div className="admin-fields">
              <label>ID<input value={item.id} onChange={e => updateProject(index, 'id', e.target.value)} /></label>
              <label>Nama<input value={item.name} onChange={e => updateProject(index, 'name', e.target.value)} /></label>
              <label>Subjudul<input value={item.subtitle} onChange={e => updateProject(index, 'subtitle', e.target.value)} /></label>
              <label>Tipe<input value={item.type} onChange={e => updateProject(index, 'type', e.target.value)} /></label>
              <label>Kategori<input value={item.category} onChange={e => updateProject(index, 'category', e.target.value)} /></label>
              <label>Status<input value={item.status} onChange={e => updateProject(index, 'status', e.target.value)} /></label>
              <label>Kode<input value={item.code} onChange={e => updateProject(index, 'code', e.target.value)} /></label>
              <label>Tone<select value={item.tone} onChange={e => updateProject(index, 'tone', e.target.value as ProjectTone)}>{PROJECT_TONES.map(tone => <option key={tone} value={tone}>{tone}</option>)}</select></label>
              <label>Repository URL<input value={item.repositoryUrl ?? ''} onChange={e => updateProject(index, 'repositoryUrl', e.target.value)} /></label>
              <label>Demo URL<input value={item.demoUrl ?? ''} onChange={e => updateProject(index, 'demoUrl', e.target.value)} /></label>
            </div>
            <label>Deskripsi<textarea value={item.description} onChange={e => updateProject(index, 'description', e.target.value)} rows={3} /></label>
            <label>Latar belakang<textarea value={item.background} onChange={e => updateProject(index, 'background', e.target.value)} rows={3} /></label>
            <label>Peran<textarea value={item.role} onChange={e => updateProject(index, 'role', e.target.value)} rows={3} /></label>
            <label>Implementasi<textarea value={item.implementation} onChange={e => updateProject(index, 'implementation', e.target.value)} rows={3} /></label>
            <label>Tantangan/Pembelajaran<textarea value={item.challenges} onChange={e => updateProject(index, 'challenges', e.target.value)} rows={3} /></label>
            <label>Teknologi (pisahkan dengan koma)<input value={item.technologies.join(', ')} onChange={e => updateProject(index, 'technologies', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} /></label>
            <label>Tujuan (satu per baris)<textarea value={item.objectives.join('\n')} onChange={e => updateProject(index, 'objectives', e.target.value.split('\n').map(s => s.trim()).filter(Boolean))} rows={4} /></label>
            <div className="admin-subsection">
              <h4>Tangkapan layar</h4>
              {(item.screenshots ?? []).map((shot, shotIndex) => (
                <div key={shotIndex} className="admin-inline">
                  <input value={shot.src} placeholder="/projects/.../beranda.png" onChange={e => {
                    const next = [...(item.screenshots ?? [])]
                    next[shotIndex] = { ...shot, src: e.target.value }
                    updateProject(index, 'screenshots', next)
                  }} />
                  <input value={shot.alt} placeholder="Deskripsi gambar" onChange={e => {
                    const next = [...(item.screenshots ?? [])]
                    next[shotIndex] = { ...shot, alt: e.target.value }
                    updateProject(index, 'screenshots', next)
                  }} />
                  <button type="button" className="admin-remove" onClick={() => updateProject(index, 'screenshots', (item.screenshots ?? []).filter((_, i) => i !== shotIndex))}>Hapus</button>
                </div>
              ))}
              <button type="button" className="admin-add" onClick={() => updateProject(index, 'screenshots', [...(item.screenshots ?? []), { src: '', alt: '' }])}>+ Tambah tangkapan layar</button>
            </div>
            <div className="admin-subsection">
              <h4>Tautan tambahan</h4>
              {(item.links ?? []).map((link, linkIndex) => (
                <div key={linkIndex} className="admin-inline">
                  <input value={link.label} placeholder="Label" onChange={e => {
                    const next = [...(item.links ?? [])]
                    next[linkIndex] = { ...link, label: e.target.value }
                    updateProject(index, 'links', next)
                  }} />
                  <input value={link.href} placeholder="https://..." onChange={e => {
                    const next = [...(item.links ?? [])]
                    next[linkIndex] = { ...link, href: e.target.value }
                    updateProject(index, 'links', next)
                  }} />
                  <button type="button" className="admin-remove" onClick={() => updateProject(index, 'links', (item.links ?? []).filter((_, i) => i !== linkIndex))}>Hapus</button>
                </div>
              ))}
              <button type="button" className="admin-add" onClick={() => updateProject(index, 'links', [...(item.links ?? []), { label: '', href: '' }])}>+ Tambah tautan</button>
            </div>
          </article>
        ))}
        <button type="button" className="admin-add" onClick={() => setSectionValue('projects', [...draft.projects, { id: '', name: '', subtitle: '', description: '', technologies: [], type: '', category: '', status: '', code: '', tone: 'blue', background: '', objectives: [], role: '', implementation: '', challenges: '' }])}>+ Tambah proyek</button>
      </div>
    }

    if (section === 'skillGroups') {
      return <div className="admin-stack">
        {draft.skillGroups.map((item, index) => (
          <article key={index} className="admin-card">
            <div className="admin-card-head"><h3>Grup {index + 1}</h3><button type="button" className="admin-remove" onClick={() => setSectionValue('skillGroups', draft.skillGroups.filter((_, i) => i !== index))}>Hapus</button></div>
            <div className="admin-fields">
              <label>Judul<input value={item.title} onChange={e => updateSkillGroup(index, 'title', e.target.value)} /></label>
              <label>Icon<select value={item.icon} onChange={e => updateSkillGroup(index, 'icon', e.target.value as IconName)}>{ICON_NAMES.map(icon => <option key={icon} value={icon}>{icon}</option>)}</select></label>
            </div>
            <label>Item (pisahkan dengan koma)<input value={item.items.join(', ')} onChange={e => updateSkillGroup(index, 'items', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} /></label>
          </article>
        ))}
        <button type="button" className="admin-add" onClick={() => setSectionValue('skillGroups', [...draft.skillGroups, { title: '', icon: 'code', items: [] }])}>+ Tambah grup</button>
      </div>
    }

    if (section === 'certifications') {
      return <div className="admin-stack">
        {draft.certifications.map((item, index) => (
          <article key={index} className="admin-card">
            <div className="admin-card-head"><h3>Sertifikasi {index + 1}</h3><button type="button" className="admin-remove" onClick={() => setSectionValue('certifications', draft.certifications.filter((_, i) => i !== index))}>Hapus</button></div>
            <label>Judul<input value={item.title} onChange={e => updateCertification(index, 'title', e.target.value)} /></label>
            <label>Penerbit<input value={item.issuer} onChange={e => updateCertification(index, 'issuer', e.target.value)} /></label>
            <label>Tahun<input value={item.year} onChange={e => updateCertification(index, 'year', e.target.value)} /></label>
            <label>URL<input value={item.url ?? ''} onChange={e => updateCertification(index, 'url', e.target.value || undefined)} /></label>
            <label>Skill (pisahkan dengan koma)<input value={(item.skills ?? []).join(', ')} onChange={e => updateCertification(index, 'skills', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} /></label>
          </article>
        ))}
        <button type="button" className="admin-add" onClick={() => setSectionValue('certifications', [...draft.certifications, { title: '', issuer: '', year: '' }])}>+ Tambah sertifikasi</button>
      </div>
    }

    const experienceKey = section as 'workExperience' | 'organizationalExperience'
    const items = draft[experienceKey]
    return <div className="admin-stack">
      {items.map((item, index) => (
        <article key={index} className="admin-card">
          <div className="admin-card-head"><h3>Entri {index + 1}</h3><button type="button" className="admin-remove" onClick={() => setSectionValue(experienceKey, items.filter((_, i) => i !== index))}>Hapus</button></div>
          <label>Periode<input value={item.period} onChange={e => updateExperience(experienceKey, index, 'period', e.target.value)} /></label>
          <label>Peran<input value={item.role} onChange={e => updateExperience(experienceKey, index, 'role', e.target.value)} /></label>
          <label>Organisasi/Perusahaan<input value={item.org} onChange={e => updateExperience(experienceKey, index, 'org', e.target.value)} /></label>
          <label>Deskripsi<textarea value={item.text} onChange={e => updateExperience(experienceKey, index, 'text', e.target.value)} rows={3} /></label>
        </article>
      ))}
      <button type="button" className="admin-add" onClick={() => setSectionValue(experienceKey, [...items, { period: '', role: '', org: '', text: '' }])}>+ Tambah entri</button>
    </div>
  }

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setChecking(true)
    setError('')
    setStatus('')
    try {
      const nextToken = await login(username, password)
      setToken(nextToken)
      setTokenState(nextToken)
      setPassword('')
      setStatus('Berhasil masuk.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal masuk.')
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = () => {
    clearToken()
    setTokenState(null)
    setAuthorized(false)
    setDraft(null)
    setChecking(false)
    setStatus('')
    setError('')
  }

  const handleSave = async () => {
    if (!draft || !token) return
    const validationError = validateDraft(draft)
    if (validationError) {
      setError(validationError)
      setStatus('')
      return
    }
    setBusy(true)
    setError('')
    setStatus('')
    try {
      const result = await saveContent(draft, token)
      await refresh()
      setStatus(result.message ?? 'Perubahan tersimpan.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Perubahan gagal disimpan.')
    } finally {
      setBusy(false)
    }
  }

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) return
    if (newPassword.length < 8) {
      setError('Password baru minimal 8 karakter.')
      return
    }
    setBusy(true)
    setError('')
    setStatus('')
    try {
      const result = await changePassword(currentPassword, newPassword, token)
      setCurrentPassword('')
      setNewPassword('')
      setStatus(result.message ?? 'Password berhasil diubah.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Password gagal diubah.')
    } finally {
      setBusy(false)
    }
  }

  const handleDownload = async () => {
    try {
      await downloadPortfolioPdf(draft ?? content)
      setStatus('PDF portofolio diunduh.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'PDF gagal diunduh.')
    }
  }

  if (checking) {
    return (
      <section className="admin-page container">
        <p className="admin-loading">Memeriksa sesi...</p>
      </section>
    )
  }

  if (!authorized) {
    return (
      <section className="admin-page container">
        <div className="admin-login">
          <Eyebrow>Area privat</Eyebrow>
          <Title as="h1">Kelola portofolio.</Title>
          <p>Masuk untuk mengubah profil, proyek, pengalaman, dan konten lainnya.</p>
          <form onSubmit={handleLogin}>
            <label>
              Username
              <input value={username} onChange={event => setUsername(event.target.value)} autoComplete="username" required />
            </label>
            <label>
              Password
              <input value={password} onChange={event => setPassword(event.target.value)} type="password" autoComplete="current-password" required />
            </label>
            <Button type="submit" icon="arrow" disabled={busy}>Masuk</Button>
          </form>
          {status && <p className="admin-status" role="status">{status}</p>}
          {error && <p className="admin-error" role="alert">{error}</p>}
        </div>
      </section>
    )
  }

  return (
    <section className="admin-page container">
      <div className="admin-head">
        <div>
          <Eyebrow>Area privat</Eyebrow>
          <Title as="h1">Kelola konten portofolio.</Title>
          <p>Ubah satu bagian, simpan, lalu perbarui halaman publik untuk melihat perubahan.</p>
        </div>
        <div className="admin-actions">
          <Button onClick={() => { void handleDownload() }} icon="arrowDown">Unduh PDF</Button>
          <Button variant="secondary" onClick={handleLogout}>Keluar</Button>
        </div>
      </div>

      {status && <p className="admin-status" role="status">{status}</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}

      <div className="admin-layout">
        <nav className="admin-tabs" aria-label="Bagian konten">
          {sections.map(item => (
            <button
              key={item.key}
              className={item.key === section ? 'active' : ''}
              aria-pressed={item.key === section}
              onClick={() => setSection(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-editor">
          <div className="admin-editor-head">
            <Title as="h2">{activeSection.label}</Title>
            <p>Perubahan hanya tersimpan setelah tombol simpan ditekan.</p>
          </div>
          <div className="admin-form">{renderSectionEditor()}</div>
          <div className="admin-actions">
            <Button onClick={() => { void handleSave() }} icon="check" disabled={busy || !draft}>Simpan bagian</Button>
          </div>
        </div>

        <aside className="admin-side">
          <form className="admin-password" onSubmit={handlePasswordChange}>
            <Title as="h2">Ubah password</Title>
            <label>
              Password saat ini
              <input value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} type="password" autoComplete="current-password" required />
            </label>
            <label>
              Password baru
              <input value={newPassword} onChange={event => setNewPassword(event.target.value)} type="password" autoComplete="new-password" required />
            </label>
            <Button type="submit" variant="secondary" disabled={busy}>Perbarui password</Button>
          </form>
          <div className="admin-note">
            <strong>Catatan</strong>
            <p>Sesi berlaku 8 jam. Metadata lama tidak diubah; bagian admin ditambahkan sebagai entri baru.</p>
          </div>
        </aside>
      </div>
    </section>
  )
}
