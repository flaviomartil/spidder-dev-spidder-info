from spidder import component, state, button


@component
def Score():
    score, set_score = state(10)
    return button("-1", on_click=lambda: set_score(score - 1))
