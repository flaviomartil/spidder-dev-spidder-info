import { SectionHeading } from "@/components/site/SectionHeading";
import { Reveal } from "@/components/site/Reveal";
import { highlight } from "@/lib/highlight";
import { IdiomTabs, type Idiom } from "./IdiomTabs";

const idioms = [
  {
    id: "conditionals",
    label: "Conditionals",
    python: `div(
    p("Details") if is_open else p("Hidden"),
    span("Too many clicks") if count >= 3 else None,
    button("Hide" if is_open else "Show"),
)`,
    react: `<div>
  {isOpen ? <p>Details</p> : <p>Hidden</p>}
  {count >= 3 && <span>Too many clicks</span>}
  <button>{isOpen ? "Hide" : "Show"}</button>
</div>`,
    notes: [
      "Only truthiness is tracked. When count goes from 3 to 4 the branch stays put.",
      "A hidden branch is never built, and a removed one stops updating.",
      "`else None` renders nothing at all.",
    ],
  },
  {
    id: "lists",
    label: "Lists",
    python: `ul([li(todo["text"], key=todo["id"]) for todo in todos])

# Filtered, with the same comprehension you'd write anywhere
ul([li(t["text"], key=t["id"]) for t in todos if not t["done"]])`,
    react: `<ul>{todos.map((todo) => <li key={todo.id}>{todo.text}</li>)}</ul>

{/* Filtered */}
<ul>
  {todos.filter((t) => !t.done).map((t) => <li key={t.id}>{t.text}</li>)}
</ul>`,
    notes: [
      "`key=` gives each row a stable identity. Without it, rows are keyed by the item.",
      "Rows with surviving keys are kept. Only new keys are built.",
      "Rows already in order stay where they are.",
    ],
  },
  {
    id: "updates",
    label: "Updates",
    python: `set_todos(todos + [new_todo])                           # add
set_todos([t for t in todos if t["id"] != todo["id"]])  # remove
set_todos(list(reversed(todos)))                        # reorder

todos.append(new_todo)  # rejected at build time, with a line number`,
    react: `setTodos([...todos, newTodo]);                  // add
setTodos(todos.filter((t) => t.id !== todo.id)); // remove
setTodos([...todos].reverse());                  // reorder

todos.push(newTodo); // compiles, then silently fails to update`,
    notes: [
      "Lists are values. Build a new one and hand it to the setter.",
      "In-place mutation is caught by the compiler, not discovered in production.",
      "Python's rules apply: `[]` is falsy, `==` compares by value, values print as Python prints them.",
    ],
  },
] as const;

export async function PythonIdioms() {
  const rendered: Idiom[] = await Promise.all(
    idioms.map(async (idiom) => ({
      id: idiom.id,
      label: idiom.label,
      notes: [...idiom.notes],
      python: await highlight(idiom.python, "python"),
      react: await highlight(idiom.react, "tsx"),
    })),
  );

  return (
    <section id="python" className="relative scroll-mt-24 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="Just Python" title="No new syntax. The Python you already write.">
          React needs <code className="font-mono text-[0.92em] text-silk">{"{cond && <X/>}"}</code> and{" "}
          <code className="font-mono text-[0.92em] text-silk">.map()</code> because JSX has no room for{" "}
          <code className="font-mono text-[0.92em] text-silk">if</code> or loops. Python already has both as
          expressions, so spidder adds nothing new to learn.
        </SectionHeading>
        <Reveal className="mt-14">
          <IdiomTabs idioms={rendered} />
        </Reveal>
      </div>
    </section>
  );
}
