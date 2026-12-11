from spidder import component, fetch, ul, li


@component
def Todos():
    todos, loading, error, reload = fetch("/api/todos", then=reload)
    return ul([li(t["text"], key=t["id"]) for t in todos])
