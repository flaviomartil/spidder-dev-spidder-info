from spidder import component, state, div, p
from spidder.ui import Checkbox


@component
def CheckboxDemo():
    terms, set_terms = state(False)
    news, set_news = state(True)

    return div(
        className="flex flex-col gap-3",
        children=[
            Checkbox(terms, on_change=lambda value: set_terms(value), label="I accept the terms"),
            Checkbox(news, on_change=lambda value: set_news(value), label="Send me product news"),
            p("Ready to sign up." if terms else "Accept the terms to continue.", className="text-sm text-slate-500"),
        ],
    )
