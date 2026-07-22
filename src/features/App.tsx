import { useState } from "react";
import { importOpenApi } from "../adapters/openapi";
import { journeyJson, acceptanceMarkdown, mswConfig } from "../core/export";
import { buildJourneys } from "../core/journeys";
import { generateMock } from "../core/mock";
import type { ApiModel, Journey } from "../core/types";
const download = (name: string, text: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
};
export function App() {
  const [api, setApi] = useState<ApiModel>();
  const [selected, setSelected] = useState<Journey>();
  const [error, setError] = useState("");
  const journeys = api ? buildJourneys(api) : [];
  const load = async (file: File) => {
    try {
      const next = await importOpenApi(await file.text());
      setApi(next);
      setSelected(buildJourneys(next)[0]);
      setError("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to parse specification",
      );
    }
  };
  const response =
    selected && api
      ? generateMock(selected.operations[0].responseSchema, api.schemas)
      : null;
  return (
    <main>
      <header>
        <p className="eyebrow">OpenAPI → product narrative</p>
        <h1>API Storyboard Lab</h1>
        <label className="upload">
          Import OpenAPI{" "}
          <input
            aria-label="Import OpenAPI"
            type="file"
            accept=".json,application/json"
            onChange={(e) =>
              e.target.files?.[0] && void load(e.target.files[0])
            }
          />
        </label>
      </header>
      {error && <p role="alert">{error}</p>}
      {!api && (
        <section className="empty">
          <h2>Start with a specification</h2>
          <p>
            Import an OpenAPI 3.x JSON file to derive real CRUD and
            authentication journeys.
          </p>
        </section>
      )}
      {api && (
        <div className="workspace">
          <aside>
            <h2>{api.title}</h2>
            <p>
              {api.operations.length} operations · {journeys.length} journeys
            </p>
            {journeys.map((j) => (
              <button
                className={selected?.id === j.id ? "selected" : ""}
                key={j.id}
                onClick={() => setSelected(j)}
              >
                {j.title}
              </button>
            ))}
          </aside>
          {selected && (
            <section className="board">
              <h2>{selected.title}</h2>
              {selected.breakingChanges.map((x) => (
                <p className="breaking" key={x}>
                  {x}
                </p>
              ))}
              <ol>
                {selected.steps.map((step) => (
                  <li key={step.title}>
                    <strong>{step.kind}</strong>
                    <h3>{step.title}</h3>
                    <p>{step.detail}</p>
                  </li>
                ))}
              </ol>
              <section className="response">
                <h3>Deterministic mock response</h3>
                <pre>{JSON.stringify(response, null, 2)}</pre>
              </section>
              <div className="exports">
                <button
                  onClick={() =>
                    download("journey.json", journeyJson(selected))
                  }
                >
                  Export journey JSON
                </button>
                <button
                  onClick={() =>
                    download("acceptance.md", acceptanceMarkdown(selected))
                  }
                >
                  Export acceptance Markdown
                </button>
                <button
                  onClick={() =>
                    download("handlers.ts", mswConfig(selected, response))
                  }
                >
                  Export MSW config
                </button>
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
