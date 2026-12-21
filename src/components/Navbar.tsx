import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { navItems } from '@/data/navigation'
import { useSiteContent } from '@/context/useSiteContent'
import { Icon } from '@/components/Icon'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { content } = useSiteContent()
  const { profile } = content

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <nav className="navbar" aria-label="Navigasi utama">
      <div className="nav-inner container">
        <Link className="brand" to="/" aria-label="Kembali ke beranda" onClick={() => setOpen(false)}>Wikadprly<span>.</span></Link>
        <div className="desktop-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
        <div className="nav-actions">
          {profile.cvUrl && <a className="button nav-cv" href={profile.cvUrl} download>CV</a>}
          <button className="menu-button" onClick={() => setOpen(!open)} aria-label={open ? 'Tutup menu' : 'Buka menu'} aria-expanded={open}><Icon name={open ? 'x' : 'menu'} size={22} /></button>
        </div>
      </div>
      {open && (
        <div className="mobile-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={() => setOpen(false)}
            >
              {item.label}<Icon name="chevron" />
            </NavLink>
          ))}
          {profile.cvUrl && <a className="mobile-cv" href={profile.cvUrl} download onClick={() => setOpen(false)}>Unduh CV<Icon name="arrowDown" /></a>}
        </div>
      )}
    </nav>
  )
}
