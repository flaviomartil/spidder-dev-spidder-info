from spidder import component, Router, h1


@component
def Person(id: str):
    return h1(f"Person {id}")


@component
def Team(name: str):
    return h1(f"Team {name}")


@component
def App():
    return Router({"/people/<id>": Person, "/people/<name>": Team})
