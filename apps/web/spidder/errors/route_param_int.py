from spidder import component, Router, h1


@component
def Person(id: int):
    return h1(f"Person {id}")


@component
def App():
    return Router({"/people/<id>": Person})
