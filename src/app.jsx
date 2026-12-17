import React from 'react'
import { createRoot } from 'react-dom/client'
import { Figure, FigureProvider, Gallery, DrawingIndex } from './figures'
import { DataTable, Matrix, Schedule, Specifications, PaintDelivery } from './tables.jsx'
import text from './report.json'
import { sections, number, Navigation, ProjectCard, Views, Overview } from './overview'

const report = 'assets/ME-473-Final-Report.pdf'
const drawings = 'assets/ME-473-Drawings.pdf'

function Heading({n}) {
  return <h2 id={sections[n-1][0]+'-title'}><span>{number(n)}</span>{sections[n-1][1]}</h2>
}

function Section({n,children}) {
  const [id] = sections[n-1]
  return <section id={id} aria-labelledby={id+'-title'} className="chapter">
    <Heading n={n}/>{children}
  </section>
}

function Todo({children}) {
  return <p className="todo">[TODO: {children}]</p>
}

// Design concepts
function Concepts() {
  const alternatives = [
    ['Wire winding',text.rejected[0]],
    ['Gear box',text.rejected[1]],
    ['Drive roller',text.selected]
  ]
  return <Section n={4}>
    {alternatives.map(([name,note],i) =>
      <div className="concept" key={name}>
        <Figure id={5+i}/>
        <div>
          <h3>{name}</h3>
          <p>{note}</p>
          {i === 2 && <p>{text.comparison}</p>}
        </div>
      </div>
    )}
    <Matrix/>
  </Section>
}

// Engineering calculations
function Equations({index}) {
  return <div className="equations">
    {text.equations[index].map(value => <div key={value}>{value.replaceAll('*',' × ').replace('in3','in³')}</div>)}
  </div>
}

function Calculations() {
  return <>
    <h3>Engineering calculations</h3>
    <p>{text.assumptions}</p>
    <details open>
      <summary>Roller speed, grip, and motor torque</summary>
      <DataTable number={17}/>
      <p>{text.grip} {text.torqueLimit}</p>
    </details>
    <details>
      <summary>Bonded connections</summary>
      <DataTable number={18}/>
      <p>{text.bonded}</p>
    </details>
    <details>
      <summary>Weight distribution and rotational stability</summary>
      <Equations index={0}/>
      <DataTable number={19}/>
      <p>{text.tank}</p>
    </details>
    <details open>
      <summary>Paint delivery analysis</summary>
      <div className="calcs">
        <div><h4>1 in</h4><Equations index={1}/><Equations index={3}/></div>
        <div><h4>4 in</h4><Equations index={2}/></div>
      </div>
      <p>{text.paintLimits}</p>
      <PaintDelivery/>
      <p>{text.paint}</p>
    </details>
    <details>
      <summary>Electrical load and battery runtime</summary>
      <DataTable number={22}/>
      <p>{text.battery}</p>
    </details>
  </>
}

function FinalDesign() {
  return <Section n={5}>
    <Views name="design">
      <div>
        <p>{text.assembly}</p>
        <Figure id={8} className="assembly"/>
        <p>{text.mass}</p>
        <p>{text.integration}</p>
        <details><summary>CAD assembly mass properties</summary><DataTable number={10}/></details>
        <details><summary>Material and component selection</summary><DataTable number={4} numeric={false}/><DataTable number={5} numeric={false}/></details>
      </div>
      <div>
        <h3>Technical and manufacturing drawings</h3>
        <DrawingIndex/>
      </div>
      <Calculations/>
    </Views>
  </Section>
}

// Testing
function Results() {
  return <Section n={7}>
    <Views name="testing">
      <div>
        <h3>Finite element analysis</h3>
        <DataTable number={11} numeric={false}/>
        <div className="two-figures">
          <Figure id={9}/><Figure id={11}/>
        </div>
        <p>{text.clamp}</p>
        <p>{text.roller}</p>
        <details>
          <summary>Stress and deformation</summary>
          <DataTable number={23}/><DataTable number={25}/>
        </details>
        <details>
          <summary>Natural frequencies</summary>
          <div className="two-figures"><Figure id={10}/><Figure id={12}/></div>
          <DataTable number={24}/><DataTable number={26}/>
        </details>
      </div>
      <div>
        <h3>Motion analysis results</h3>
        <DataTable number={28}/>
        <p>{text.motion}</p>
        <Figure id={14}/>
        <details>
          <summary>Axial displacement and linear motor force</summary>
          <Figure id={13}/><Figure id={15}/>
        </details>
      </div>
      <div>
        <h3>Flow simulation results</h3>
        <p>{text.flowSetup}</p>
        <Figure id={18}/>
        <DataTable number={30}/>
        <p>{text.flow}</p>
        <details>
          <summary>Pressure and velocity results</summary>
          <div className="two-figures"><Figure id={16}/><Figure id={17}/></div>
          <DataTable number={29}/>
        </details>
      </div>
      <div>
        <h3>Physical testing</h3>
        <p>{text.balance}</p>
        <p>{text.tests}</p>
        <Todo>physical test results</Todo>
        <Todo>what failed and what we changed</Todo>
      </div>
    </Views>
  </Section>
}

function Download({href,title}) {
  return <a className="download" href={href} download>
    <span>{title}</span><span className="font-mono">PDF ↓</span>
  </a>
}

// Project record
function App() {
  return <FigureProvider>
    <a className="skip" href="#problem">Problem statement</a>
    <Navigation/>
    <main className="page-width layout">
      <ProjectCard report={report}/>
      <Overview/>
      <div className="chapters">
        <Section n={1}>
          {text.problem.split(' The main challenge').map((part,i) =>
            <p key={i}>{i === 1 ? 'The main challenge'+part : part}</p>
          )}
        </Section>
        <Section n={2}>
          <Specifications/>
          <details>
            <summary>Project objectives</summary>
            <ul className="list-disc pl-5 space-y-2">{text.objectives.map(item => <li key={item}>{item}</li>)}</ul>
          </details>
        </Section>
        <Section n={3}>
          <p>{text.background}</p>
          <div className="patent-figures">
            <Figure id={1}/><Figure id={2}/><Figure id={3}/>
          </div>
          <details>
            <summary>References</summary>
            {text.references.map(ref => <p className="reference" key={ref}>{ref}</p>)}
          </details>
        </Section>
        <Concepts/>
        <FinalDesign/>
        <Section n={6}>
          <p>{text.manufacturing}</p>
          <Todo>manufacturing and prototype build record</Todo>
        </Section>
        <Results/>
        <Section n={8}><Schedule/></Section>
        <Section n={9}>
          <dl className="credits">
            <div><dt>Group 9</dt><dd>{text.team.map(name => <div key={name}>{name}</div>)}</dd></div>
            <div><dt>ME 473 Senior Design I</dt><dd>{text.faculty}<br/>Mechanical Engineering Department<br/>The City College of New York</dd></div>
          </dl>
        </Section>
        <Section n={10}>
          <Gallery/>
          <Todo>prototype photos and video</Todo>
        </Section>
        <Section n={11}>
          <Download href={report} title="ME 473 Final Report"/>
          <Download href={drawings} title="Appendix A. Technical and Manufacturing Drawings"/>
        </Section>
        <footer className="flex items-center justify-between gap-4">
          <span>ME 473　/　Group 9</span><a href="#top">Back to top ↑</a>
        </footer>
      </div>
    </main>
  </FigureProvider>
}

createRoot(document.getElementById('root')).render(<App/>)

