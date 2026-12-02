"use client";

import { useState } from "react";
import { emotions, models } from "@/lib/ml-data";

const share = (row: number[], j: number) => row[j] / row.reduce((a, b) => a + b, 0);
const pct = (v: number) => `${Math.round(v * 100)}%`;

export default function Lab() {
  const [m, setM] = useState(2);
  const [cell, setCell] = useState<[number, number]>([2, 6]);
  const model = models[m];
  const [r, c] = cell;
  const row = model.confusion[r];
  const total = row.reduce((a, b) => a + b, 0);

  return (
    <div className="lab">
      <fieldset className="lab-models">
        <legend className="sr-only">Choose a model</legend>
        {models.map((x, i) => (
          <label key={x.label} data-on={i === m || undefined}>
            <input type="radio" name="model" checked={i === m} onChange={() => setM(i)} />
            <span>{x.label}</span>
            <strong>{x.accuracy.toFixed(1)}%</strong>
            <small>{x.test}, macro-F1 {x.macroF1.toFixed(2)}</small>
          </label>
        ))}
      </fieldset>
      <p className="fine">{model.note}</p>

      <table className="matrix">
        <caption>Where the model gets confused. Rows are the true expression, columns the prediction. Select a square.</caption>
        <thead>
          <tr><td />{emotions.map((e) => <th key={e} scope="col"><abbr title={e}>{e.slice(0, 3)}</abbr></th>)}</tr>
        </thead>
        <tbody>
          {model.confusion.map((vals, i) => (
            <tr key={emotions[i]}>
              <th scope="row">{emotions[i]}</th>
              {vals.map((_, j) => {
                const v = share(vals, j);
                return (
                  <td key={j}>
                    <button type="button" aria-pressed={i === r && j === c} data-diagonal={i === j || undefined}
                      aria-label={`True ${emotions[i]}, predicted ${emotions[j]}: ${pct(v)}`}
                      style={{ "--v": v } as React.CSSProperties}
                      onClick={() => setCell([i, j])} onPointerEnter={() => setCell([i, j])} onFocus={() => setCell([i, j])}>
                      {Math.round(v * 100)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="lab-read">
        Of {total.toLocaleString("en-US")} {emotions[r].toLowerCase()} faces, {row[c].toLocaleString("en-US")} ({pct(share(row, c))}) were
        {r === c ? " read correctly." : ` mistaken for ${emotions[c].toLowerCase()}.`}
      </p>
    </div>
  );
}
