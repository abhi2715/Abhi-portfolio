"use client";

import { useState } from "react";
import { analyse, samples, type Skill } from "@/lib/fit";
import { person } from "@/lib/content";

type Result = ReturnType<typeof analyse>;

function Names({ items }: { items: Skill[] }) {
  return <ul className="stack">{items.map((s) => <li key={s.name}>{s.name}</li>)}</ul>;
}

export default function Fit() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const run = (value: string) => {
    setText(value);
    setResult(value.trim() ? analyse(value) : null);
    window.dispatchEvent(new Event("core:pulse"));
  };

  const total = result ? result.proven.length + result.listed.length + result.missing.length : 0;
  const mail = result
    ? `mailto:${person.email}?subject=${encodeURIComponent("A role that matches your work")}&body=${encodeURIComponent(
        `Hi ${person.name},\n\nI checked a job description on your portfolio. Matching skills with public code: ${result.proven.map((s) => s.name).join(", ")}.\n\n`,
      )}`
    : "";

  return (
    <div className="fit-tool">
      <form onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <label htmlFor="jd">Job description</label>
        <textarea id="jd" rows={5} value={text} placeholder="Paste the role you are hiring for"
          onChange={(e) => { setText(e.target.value); setResult(null); }} />
        <div className="fit-row">
          <button type="submit" className="button solid">Check the match</button>
          <span>or try a sample:</span>
          {samples.map((s) => <button type="button" className="chip" key={s.label} onClick={() => run(s.text)}>{s.label}</button>)}
        </div>
      </form>

      <p className="sr-only" role="status">
        {result ? `${result.proven.length} of ${total} recognised skills have public code behind them` : ""}
      </p>

      {result && total === 0 && (
        <p className="fit-empty">I did not recognise any technical skills in that text. Paste the requirements section, including tool names.</p>
      )}

      {result && total > 0 && (
        <div className="fit-result">
          <p className="fit-score">
            <strong>{result.proven.length}<small> of {total}</small></strong>
            <span>skills I recognised in this description have public code behind them.</span>
          </p>
          <div className="fit-meter" aria-hidden="true">
            {result.proven.map((s) => <i key={s.name} data-kind="proven" />)}
            {result.listed.map((s) => <i key={s.name} data-kind="listed" />)}
            {result.missing.map((s) => <i key={s.name} />)}
          </div>
          <ul className="fit-proof">
            {result.proven.map((s) => (
              <li key={s.name}>
                <h3>{s.name}</h3>
                <p>{s.how}</p>
                <p className="fit-links">
                  {s.evidence!.map((e) => (
                    <a key={e.name} href={e.href} {...(e.href.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{e.name}</a>
                  ))}
                </p>
              </li>
            ))}
          </ul>
          {result.listed.length > 0 && (<><h3>On my résumé, no public project yet</h3><Names items={result.listed} /></>)}
          {result.missing.length > 0 && (<><h3>Not in my work yet</h3><Names items={result.missing} /></>)}
          {result.proven.length > 0 && <div className="actions"><a className="button solid" href={mail}>Email me about this role</a></div>}
        </div>
      )}
      <p className="fine">
        Runs entirely in your browser, so the description is never sent anywhere. It matches a fixed list of skills by keyword
        and can miss wording or context, so read it as a starting point.
      </p>
    </div>
  );
}
