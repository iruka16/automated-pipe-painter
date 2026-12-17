import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import figures from './figures.json'

const Viewer = createContext(null)
const all = Object.keys(figures)
const sheets = all.filter(id => id.startsWith('A'))
const photos = all.filter(id => !id.startsWith('A'))
const groups = [
  ['Literature review', ['1','2','3']],
  ['Schedule', ['4']],
  ['Design concepts', ['5','6','7']],
  ['CAD assembly', ['8']],
  ['Finite element analysis', ['9','10','11','12']],
  ['Motion analysis', ['13','14','15']],
  ['Flow simulation', ['16','17','18']],
  ['Drawings', sheets]
]

function Caption({ id }) {
  return <><strong>Fig. {id}</strong> — {figures[id].caption}</>
}

function Image({ id, eager }) {
  const {src, width, height, caption} = figures[id]
  return <img src={src} width={width} height={height} alt={caption}
              loading={eager ? 'eager' : 'lazy'} decoding="async"/>
}

// Project photographs and figures
export function ProjectFigures() {
  const selection = ['8', '7', '18', '9', 'A3']
  const show = useContext(Viewer)
  const [index, select] = useState(0)
  const id = selection[index]
  const step = by => select(current => (current + by + selection.length) % selection.length)
  return (
    <figure className="project-figures">
      <button className="project-image" onClick={() => show(id, selection)}
              aria-label={'Enlarge Fig. ' + id + ' — ' + figures[id].caption}>
        <Image id={id} eager/>
      </button>
      <figcaption className="figure-strip">
        <div aria-live="polite"><Caption id={id}/></div>
        <div className="flex gap-1.5">
          <button onClick={() => step(-1)} aria-label="Previous project figure">←</button>
          <button onClick={() => step(1)} aria-label="Next project figure">→</button>
        </div>
      </figcaption>
    </figure>
  )
}

export function Figure({ id, className = '', eager = false, group = photos }) {
  const show = useContext(Viewer)
  return (
    <figure className={'plate ' + className}>
      <button type="button" onClick={() => show(String(id), group)}
        aria-label={'Enlarge Fig. ' + id + ' — ' + figures[id].caption}>
        <Image id={id} eager={eager}/>
      </button>
      <figcaption><Caption id={id}/></figcaption>
    </figure>
  )
}

// Figure viewer
export function FigureProvider({children}) {
  const dialog = useRef(null)
  const stage = useRef(null)
  const [view,setView] = useState(null)
  const [zoom,setZoom] = useState(false)
  const show = (id, list) => {
    setZoom(false)
    setView({id, list})
  }
  useEffect(() => {
    if (view && !dialog.current.open) dialog.current.showModal()
  }, [view])
  useEffect(() => {
    const box = stage.current
    if (!box) return
    box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2
    box.scrollTop = (box.scrollHeight - box.clientHeight) / 2
  }, [view, zoom])
  function move(by) {
    const {id, list} = view
    show(list[(list.indexOf(id) + by + list.length) % list.length], list)
  }
  function keys(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }
  return <Viewer.Provider value={show}>
    {children}
    <dialog ref={dialog} aria-label="Figure viewer" onKeyDown={keys}
      onClose={() => setView(null)}
      onClick={e => { if (e.target === e.currentTarget) dialog.current.close() }}>
      {view && <figure className="viewer">
        <div className="flex items-center gap-4 justify-between">
          <span className="label">Fig. {view.id}</span>
          <div className="controls flex items-center gap-4">
            <button onClick={() => setZoom(!zoom)}>{zoom ? 'Fit' : 'Zoom in'}</button>
            <a href={figures[view.id].src} download>PNG ↓</a>
            <button autoFocus onClick={() => dialog.current.close()}>Close ×</button>
          </div>
        </div>
        <div ref={stage} className={'viewer-stage' + (zoom ? ' zoom' : '')}
          onClick={() => setZoom(!zoom)}>
          <Image id={view.id} eager/>
        </div>
        <figcaption className="viewer-footer">
          <button onClick={() => move(-1)} aria-label="Previous figure">←</button>
          <div aria-live="polite"><Caption id={view.id}/></div>
          <button onClick={() => move(1)} aria-label="Next figure">→</button>
        </figcaption>
      </figure>}
    </dialog>
  </Viewer.Provider>
}

// Drawing sheets
export function DrawingIndex() {
  const [id, choose] = useState('A3')
  const names = ['Supporting platform','Hollow connecting rod','Painting clamp half','Foam sponge','Steel rod',
    'Brass nozzle','Roller base','Rod base','Roller fork','Drive roller']
  return <div className="drawing-index">
    <div className="drawing-list" role="group" aria-label="Technical and manufacturing drawings">
      {sheets.map((number,i) => <button key={number} aria-pressed={number === id} onClick={() => choose(number)}>
        <span className="font-mono">{number}</span>{names[i]}
      </button>)}
    </div>
    <div className="min-w-0" aria-live="polite">
      <Figure id={id} group={sheets}/>
      <a href={figures[id].src} download className="inline-link">Download {id} (PNG) ↓</a>
    </div>
  </div>
}

// Gallery
export function Gallery() {
  const [id, choose] = useState('5')
  const index = all.indexOf(id)
  const step = amount => choose(all[(index+amount+all.length)%all.length])
  return (
    <div className="gallery">
      <div className="gallery-bar">
        <select value={id} aria-label="Select figure" onChange={e => choose(e.target.value)}>
          {groups.map(([name, ids])=><optgroup key={name} label={name}>
            {ids.map(key => <option key={key} value={key}>Fig. {key} — {figures[key].caption}</option>)}
          </optgroup>)}
        </select>
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => step(-1)} aria-label="Previous figure">←</button>
          <span className="font-mono text-sm">{index+1} / {all.length}</span>
          <button onClick={() => step(1)} aria-label="Next figure">→</button>
        </div>
      </div>
      <div aria-live="polite">
        <Figure id={id} group={all} className="gallery-figure"/>
      </div>
    </div>
  )
}

export function GanttLink() {
  const show = useContext(Viewer)
  return <button className="inline-link" onClick={() => show('4',photos)}>View Fig. 4 ↗</button>
}

