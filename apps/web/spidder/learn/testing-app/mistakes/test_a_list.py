from spidder.testing import click, render

from habits import HabitRow

READING = {"id": 1, "name": "Read 10 pages", "streak": 4, "done": False}


def test_keeps_what_it_was_called_with():
    checked = []
    screen = render(HabitRow(READING, on_check=lambda id: checked.append(id)))
    click(screen.find(role="button"))
    assert checked == [1]
