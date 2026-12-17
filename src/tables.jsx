import React, { useState } from 'react'
import tables from './tables.json'
import titles from './captions.json'
import schedule from './schedule.json'
import figures from './figures.json'
import { GanttLink } from './figures'

export function DataTable({ number, className = '', data, numeric = true, title }) {
  const [head,...rows] = data || tables[number]
  const label = title || titles[number].replace(/\s+\.$/,'')
  return (
    <div className={'scroll-table ' + className} role="region" tabIndex={0} aria-label={label}>
      <table className={numeric ? 'numeric' : ''}>
        {number && <caption><b>Table {number}</b> — {label}</caption>}
        <thead><tr>{head.map((h,i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map(([first,...cells],i) =>
          <tr key={i}>
            <th scope="row">{first}</th>
            {cells.map((cell,j) => <td key={j}>{cell}</td>)}
          </tr>
        )}</tbody>
      </table>
    </div>
  )
}

// Requirements
export function Specifications() {
  const spec = tables[6]
  const conditions = tables[1]
  const data = [
    ['Parameter','Design target'],
    spec[1], conditions[2], spec[6], spec[3], spec[7], spec[8], spec[9], spec[4], spec[5], spec[2], spec[10]
  ]
  return <>
    <DataTable data={data} title="Scope and requirements" className="specs"/>
    <details>
      <summary>Design specifications and boundary conditions</summary>
      <DataTable data={conditions} title="Conditions" numeric={false}/>
    </details>
  </>
}

// Decision matrix
export function Matrix() {
  const [head,sub,...rows] = tables[2]
  const totals = rows.at(-1)
  return (
    <div className="scroll-table" role="region" tabIndex={0} aria-label="Weighted decision matrix">
      <table className="matrix numeric">
        <caption><b>Table 2</b> — {titles[2]}</caption>
        <thead>
          <tr>
            <th scope="col" rowSpan="2">{head[0]}</th>
            <th scope="col" rowSpan="2">{head[1]}</th>
            {[2,4,6].map(index => <th key={index} scope="colgroup" colSpan="2">{head[index]}</th>)}
          </tr>
          <tr>{sub.slice(2).map((label,i) => <th key={i} scope="col">{label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.slice(0,-1).map(([attribute,...values]) =>
            <tr key={attribute}>
              <th scope="row">{attribute}</th>
              {values.map((value,i) => <td key={i}>{value}</td>)}
            </tr>
          )}
        </tbody>
        <tfoot><tr>
          <th scope="row" colSpan="2">{totals[0]}</th>
          {[3,5,7].map(index => <td key={index} colSpan="2">{totals[index]}</td>)}
        </tr></tfoot>
      </table>
    </div>
  )
}

// Paint delivery
export function PaintDelivery() {
  const [row, setRow] = useState(1)
  const [diameter, flow, utilization] = tables[20][row]
  const [, duration, distance] = tables[21][row]
  return <>
    <div className="paint">
      <div className="paint-head">
        <h4>Pipe diameter</h4>
        <div role="group" aria-label="Pipe diameter">
          {tables[20].slice(1).map(([size],index) =>
            <button key={size} onClick={() => setRow(index+1)}
              aria-pressed={row === index+1}>{size}</button>
          )}
        </div>
      </div>
      <dl aria-live="polite" aria-label={diameter} aria-atomic="true">
        <div><dt>Required flow rate</dt><dd>{flow}</dd></div>
        <div><dt>Tank duration</dt><dd>{duration}</dd></div>
        <div><dt>Painting distance</dt><dd>{distance}</dd></div>
      </dl>
      <div className="meter" aria-hidden="true"><span style={{width:utilization}}/></div>
      <div className="flex justify-between text-sm gap-3">
        <span>Pump capacity utilization</span><output className="font-mono">{utilization}</output>
      </div>
    </div>
    <details className="paint-tables">
      <summary>Tables 20 &amp; 21</summary>
      <DataTable number={20}/>
      <DataTable number={21}/>
    </details>
  </>
}

// Gantt chart
export function Schedule() {
  return (
    <figure className="schedule">
      <div className="scroll-table" role="region" tabIndex={0} aria-label="Senior Design I project schedule">
        <table aria-label="Gantt">
          <thead><tr>
            <th scope="col">Tasks</th>
            {schedule.dates.map(day => <th key={day} scope="col"><span>{day}</span></th>)}
          </tr></thead>
          <tbody>
            {schedule.tasks.map(([task,dates]) =>
              <tr key={task}><th scope="row">{task}</th>
                {dates.map((active,i) => <td key={i} className={active ? 'scheduled' : ''}
                  title={active ? task + ' — ' + schedule.dates[i] : undefined}>
                  {active === 1 && <span className="sr-only">{schedule.dates[i]}</span>}
                </td>)}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <figcaption className="flex justify-between items-baseline gap-3 flex-wrap">
        <span><strong>Fig. 4</strong> — {figures['4'].caption}</span>
        <GanttLink/>
      </figcaption>
    </figure>
  )
}

