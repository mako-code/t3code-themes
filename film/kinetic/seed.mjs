import { DatabaseSync } from "node:sqlite";
import { randomUUID as uid } from "node:crypto";
const db = new DatabaseSync("work/profile/userdata/statev2.sqlite");
const project = db
  .prepare("select project_id id from projection_projects where title='Chroma'")
  .get().id;
let i = 0;
for (const title of [
  "Blend two colours",
  "Review the gradient",
  "Add a shade picker",
  "Export a palette",
  "Set up the canvas",
  "Animate the swatches",
  "Improve shortcuts",
]) {
  const id = "kinetic-chroma-" + i,
    date = new Date(Date.now() - (i * 32 + 2) * 60 * 1000).toISOString();
  db.prepare(
    "insert or replace into projection_threads(thread_id,project_id,title,branch,created_at,updated_at,model_selection_json,latest_user_message_at)values(?,?,?,'main',?,?,?,?)",
  ).run(
    id,
    project,
    title,
    date,
    date,
    JSON.stringify({ provider: "codex", model: "gpt-6.3-astra" }),
    date,
  );
  db.prepare("delete from projection_thread_messages where thread_id=?").run(
    id,
  );
  let pair =
    i === 1
      ? [
          "Can we smooth out the colour transitions?",
          "### Gradient review\n\nThe blend now follows a smooth curve, with a softer start and finish.\n\n```diff\n  function fade(t: number) {\n-   return t\n+   return t * t * (3 - 2 * t)\n  }\n```\n\n**12 checks passed** \u00b7 Preview ready.",
        ]
      : [
          "Blend coral and blue into a smooth gradient.",
          "### A softer blend\n\nI mixed the colours in OKLab to keep the middle of the gradient bright.\n\n```css\n.canvas {\n  background: linear-gradient(\n    120deg in oklab, #f77752, #81b6cb\n  );\n}\n```\n\nDrag either colour stop to adjust the blend.",
        ];
  for (let j = 0; j < 2; j++) {
    let at = new Date(Date.parse(date) + j * 5000).toISOString();
    db.prepare(
      "insert into projection_thread_messages(message_id,thread_id,turn_id,role,text,is_streaming,created_at,updated_at) values(?,?,?,?,?,0,?,?)",
    ).run(uid(), id, id + "-turn", j ? "assistant" : "user", pair[j], at, at);
  }
  i++;
}
