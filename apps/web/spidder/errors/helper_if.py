from spidder import component, state, p


def grade(score):
    if score >= 50:
        return "pass"
    return "fail"


@component
def Result():
    score, set_score = state(70)
    return p(grade(score))
