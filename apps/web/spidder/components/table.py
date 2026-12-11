from spidder import component, state, div
from spidder.ui import Button, Stack, Switch, Table

PEOPLE = [
    {"id": 1, "name": "Ada Lovelace", "role": "Engineer", "status": "Active", "age": 36},
    {"id": 2, "name": "Grace Hopper", "role": "Admiral", "status": "Away", "age": 45},
    {"id": 3, "name": "Linus Torvalds", "role": "Engineer", "status": "Active", "age": 36},
    {"id": 4, "name": "Margaret Hamilton", "role": "Director", "status": "Offline", "age": 33},
    {"id": 5, "name": "Alan Turing", "role": "Researcher", "status": "Away", "age": 41},
]

COLUMNS = [
    {"key": "name", "label": "Name", "avatar": True},
    {"key": "role", "label": "Role", "sortable": False},
    {"key": "status", "label": "Status", "badge": {"Active": "green", "Away": "amber"}},
    {"key": "age", "label": "Age", "align": "right"},
]


@component
def TableDemo():
    people, set_people = state(PEOPLE)
    striped, set_striped = state(False)

    return div(
        className="flex w-[38rem] max-w-full flex-col gap-4",
        children=[
            Table(COLUMNS, people, empty="Nobody here", striped=striped),
            Stack(
                horizontal=True,
                justify="between",
                children=[
                    Switch(striped, on_change=set_striped, label="Striped"),
                    Button("Clear rows", variant="secondary", size="sm", on_click=lambda: set_people([]))
                    if people
                    else Button("Bring them back", variant="secondary", size="sm", on_click=lambda: set_people(PEOPLE)),
                ],
            ),
        ],
    )
