from spidder.testing import calls, click, render

from habits import HabitRow

READING = {"id": 1, "name": "Read 10 pages", "streak": 4, "done": False}


def test_tells_its_parent_which_habit_is_done():
    checked = calls()
    screen = render(HabitRow(READING, on_check=checked))
    click(screen.find(role="button", name="Mark Read 10 pages done"))
    assert checked.calls == [[1]]


def test_shows_the_streak():
    checked = calls()
    screen = render(HabitRow(READING, on_check=checked))
    assert screen.has(text="4 day streak")


def test_a_done_habit_cannot_be_done_again():
    checked = calls()
    screen = render(HabitRow({**READING, "done": True}, on_check=checked))
    assert screen.find(role="button").disabled
    assert checked.calls == []
