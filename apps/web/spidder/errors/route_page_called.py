from spidder import component, Router, h1


@component
def Home():
    return h1("Home")


@component
def App():
    return Router({"/": Home()})
