from spidder import component, fetch, ul, li


@component
def Users():
    users = fetch("/api/users.json")
    return ul([li(user["name"], key=user["id"]) for user in users])
