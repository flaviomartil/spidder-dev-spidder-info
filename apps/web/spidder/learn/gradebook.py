from dataclasses import dataclass, replace

from spidder import button, component, div, input, li, p, state, ul


@dataclass
class Student:
    name: str
    scores: list


def grade(score):
    if score >= 90:
        return "A"
    elif score >= 75:
        return "B"
    elif score >= 50:
        return "C"
    return "F"


def summary(scores):
    if not scores:
        return "no scores yet"
    mean = sum(scores) / len(scores)
    return f"average {mean:.1f}, {grade(mean)}"


def grades_given(students):
    counts = {}
    for student in students:
        if not student.scores:
            continue
        letter = grade(sum(student.scores) / len(student.scores))
        counts[letter] = counts.get(letter, 0) + 1
    parts = []
    for letter in sorted(counts):
        parts.append(f"{letter}: {counts[letter]}")
    return ", ".join(parts) if parts else "none yet"


def parse_score(text):
    try:
        score = int(text)
    except ValueError:
        return None
    if score < 0 or score > 100:
        return None
    return score


def add_score(students, name, score):
    return [replace(s, scores=s.scores + [score]) if s.name == name else s for s in students]


@component
def Gradebook():
    students, set_students = state([Student("Ada", [92, 88]), Student("Grace", [71]), Student("Alan", [])])
    typed, set_typed = state("")
    score = parse_score(typed)
    return div(
        input(value=typed, placeholder="A score, 0 to 100", on_input=set_typed,
              className="w-48 rounded border border-white/15 bg-transparent px-2 py-1"),
        p("Type a whole number from 0 to 100" if score is None else f"Adding {score}", className="hint text-sm text-silk-3"),
        ul([
            li(
                f"{student.name}: {summary(student.scores)} ",
                button("+ score", disabled=score is None,
                       on_click=lambda: (set_students(add_score(students, student.name, score)), set_typed("")),
                       className="ml-2 rounded bg-white/10 px-2 text-sm disabled:opacity-40"),
                key=student.name,
                className="row",
            )
            for student in students
        ], className="my-3 space-y-1"),
        p(f"Grades given: {grades_given(students)}", className="given"),
        className="space-y-2",
    )
