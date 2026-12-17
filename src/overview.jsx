import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ProjectFigures } from './figures'
import text from './report.json'

export const sections = [
  ['problem','Problem statement'],
  ['scope','Scope & requirements'],
  ['background','Background & literature'],
  ['concepts','Concepts'],
  ['design','Final design'],
  ['manufacturing','Manufacturing & prototype build'],
  ['testing','Testing & results'],
  ['schedule','Schedule'],
  ['team','Team & sponsor'],
  ['gallery','Photo/video gallery'],
  ['downloads','Downloads']
]
export const number = value => String(value).padStart(2,'0')
const routes = {
  design: [['design','CAD assembly'],['drawings','Drawings'],['calculations','Calculations']],
  testing: [['testing','Stress'],['motion','Motion'],['flow','Flow'],['physical','Physical testing']]
}
const links = [['top','Overview'],['concepts','Concepts'],['design','Design'],['testing','Results']]

// Section views
export function Views({ name, children }) {
  const items = routes[name]
  const current = () => items.findIndex(([id]) => location.hash === '#' + id)
  const [selected, setSelected] = useState(() => Math.max(0,current()))
  useLayoutEffect(() => {
    function change() {
      const index = current()
      if (index >= 0) setSelected(index)
    }
    window.addEventListener('hashchange',change)
    return () => window.removeEventListener('hashchange',change)
  }, [items])
  return <>
    <nav className="view-tabs" aria-label={name === 'design' ? 'Final design' : 'Testing and results'}>
      {items.map(([id,label],i) => <a key={id} href={'#'+id}
          aria-current={i === selected ? 'page' : undefined}
          onClick={() => setSelected(i)}>{label}</a>)}
    </nav>
    {items.map(([id,label],i) => (
      <div className="view-panel" key={id} hidden={selected !== i} aria-label={label}>
        {children[i]}
      </div>
    ))}
  </>
}

// Main navigation
export function Navigation() {
  const [active, setActive] = useState('top')
  const [open, setOpen] = useState(false)
  const nav = useRef(null)
  const toggle = useRef(null)
  const parent = active === 'testing' ? 'testing' :
    ['design','manufacturing'].includes(active) ? 'design' :
    ['concepts','background'].includes(active) ? 'concepts' :
    ['problem','scope','top'].includes(active) ? 'top' : 'more'

  useEffect(() => {
    const chapters = sections.map(([id]) => document.getElementById(id))
    function track() {
      const cutoff = Math.min(window.innerHeight * .33,240)
      const found = chapters.filter(el => el.getBoundingClientRect().top < cutoff).at(-1)
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3
      const onGallery = location.hash === '#gallery' && chapters[9].getBoundingClientRect().top > 0
      setActive(atEnd && !onGallery ? 'downloads' : found?.id || 'top')
    }
    function jump() {
      const key = location.hash.slice(1)
      const group = Object.keys(routes).find(group => routes[group].some(([id]) => id === key))
      const dest = key && document.getElementById(group || key)
      if (dest) dest.scrollIntoView({block:'start'})
      setOpen(false)
      track()
    }
    function outside(e) {
      if (!nav.current?.contains(e.target)) setOpen(false)
    }
    function escape(e) {
      if (e.key === 'Escape' && toggle.current?.getAttribute('aria-expanded') === 'true') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    const watcher = new ResizeObserver(track)
    watcher.observe(document.body)
    jump()
    window.addEventListener('scroll',track,{passive:true})
    window.addEventListener('resize',track)
    window.addEventListener('hashchange',jump)
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',escape)
    return () => {
      window.removeEventListener('scroll',track)
      window.removeEventListener('resize',track)
      window.removeEventListener('hashchange',jump)
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',escape)
      watcher.disconnect()
    }
  }, [])
  return (
    <header className="top-nav">
      <nav className="dock" ref={nav} aria-label="Project navigation">
        {links.map(([id,label]) =>
          <a key={id} href={'#'+id} className={'nav-'+id} aria-current={parent === id ? 'location' : undefined}
            onClick={() => setOpen(false)}>{label}</a>
        )}
        <span className="dock-rule" aria-hidden="true"/>
        <button ref={toggle} className={'section-toggle'+(parent==='more'?' current':'')}
          aria-controls="chapters" aria-expanded={open} onClick={() => setOpen(!open)}>
          Sections <span aria-hidden="true"/>
        </button>
        <ol hidden={!open} id="chapters">
          {sections.map(([id,name],i) =>
            <li key={id}>
              <a href={'#'+id} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>
                <span>{number(i+1)}</span>{name}
              </a>
            </li>
          )}
        </ol>
      </nav>
    </header>
  )
}

// Project card
export function ProjectCard({report}) {
  const card = useRef(null)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height
      card.current?.style.setProperty('--overview-height',height+'px')
    })
    observer.observe(document.getElementById('overview'))
    return () => observer.disconnect()
  }, [])
  return (
    <aside ref={card} className="project-card" aria-label="Group 9">
      <ProjectFigures/>
      <div className="group-name">
        <a href="#team">Group 9</a>
        <p>Mechanical Engineering Department<br/>The City College of New York</p>
      </div>
      <a href={report} target="_blank" rel="noopener" className="pdf-link">
        <span>View final report</span><span>PDF <span aria-hidden="true">↗</span></span>
      </a>
    </aside>
  )
}

function Shortcut({section,links}) {
  const [id,label] = sections[section-1]
  return (
    <div className={'shortcut '+id+'-link'}>
      <a href={'#'+id} className="shortcut-link">
        <span className="shortcut-number">{number(section)}</span>
        <span className="corner" aria-hidden="true">↘</span>
        <span className="shortcut-title">{label}</span>
      </a>
      <div className="shortcut-links">{links.map(([key,name]) => (
        <a key={key} href={'#'+key} onClick={() => {
          if (location.hash === '#'+key) document.getElementById(id).scrollIntoView()
        }}>{name}</a>
      ))}</div>
    </div>
  )
}

// Overview
export function Overview() {
  return (
    <div id="overview">
      <div className="intro">
        <div className="course-line">
          <span className="stripes" aria-hidden="true"><i/><i/><i/></span>
          <span>ME 473</span><span className="slash">/</span>Senior Design I
          <time dateTime="2026-12-14">12/14/2026</time>
        </div>
        <h1>Automated <span>Pipe Painter</span></h1>
        <p>{text.overview}</p>
      </div>
      <dl className="metrics" aria-label="Design targets">
        <div><dt>Diameter range</dt><dd>1–4 <span>in</span></dd></div>
        <div><dt>Target speed</dt><dd>1.25 <span>in/s</span></dd></div>
        <div><dt>Tank capacity</dt><dd>1 <span>qt</span></dd></div>
      </dl>
      <div className="shortcuts">
        <Shortcut section={5} links={[['drawings','Drawings'],['calculations','Calculations']]}/>
        <Shortcut section={7} links={[['testing','Stress'],['motion','Motion'],['flow','Flow']]}/>
      </div>
    </div>
  )
}

