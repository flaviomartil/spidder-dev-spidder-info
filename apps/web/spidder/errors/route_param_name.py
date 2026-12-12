from spidder import component, Router, h1


@component
def Person(id: str):
    return h1(f"Person {id}")


@component
def App():
    return Router({"/people/<person_id>": Person})
