from spidder import component, state, fetch, div, ul, li
from spidder.ui import AsyncView, Button, Stack


@component
def AsyncViewDemo():
    url, set_url = state("/learn-data/people.json")
    people, loading, error, reload = fetch(url)

    return div(
        className="flex w-[30rem] max-w-full flex-col gap-4",
        children=[
            Stack(
                horizontal=True,
                gap="sm",
                children=[
                    Button("Load the team", variant="secondary", on_click=lambda: set_url("/learn-data/people.json")),
                    Button("Load a missing file", variant="secondary", on_click=lambda: set_url("/learn-data/missing.json")),
                    Button("Reload", variant="ghost", on_click=reload),
                ],
            ),
            AsyncView(
                loading,
                error,
                label="Loading the team",
                on_retry=reload,
                children=ul(
                    className="divide-y divide-zinc-200 text-sm",
                    children=[li(person["name"], key=person["id"], className="py-1.5") for person in people],
                ),
            ),
        ],
    )
