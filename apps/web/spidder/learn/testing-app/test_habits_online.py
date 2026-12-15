from spidder.testing import click, fill, mock_fetch, render, submit, wait

from habits_online import HabitsOnline

READING = {"id": 1, "name": "Read 10 pages", "streak": 4, "done": False}
WALKING = {"id": 2, "name": "Walk outside", "streak": 12, "done": True}
STRETCHING = {"id": 3, "name": "Stretch", "streak": 0, "done": False}


def test_shows_loading_until_the_server_answers():
    mock_fetch("/api/habits", json=[READING, WALKING], delay=2)
    screen = render(HabitsOnline())
    assert screen.has(text="Loading...")
    wait(2)
    assert screen.find(text="1 of 2 habits done").tag == "p"


def test_adds_a_habit():
    mock_fetch("/api/habits", json=[READING])
    added = mock_fetch("/api/habits", method="POST", json=STRETCHING, status=201)
    screen = render(HabitsOnline())
    # After adding, the app fetches the list again: the newest mock answers.
    mock_fetch("/api/habits", json=[READING, STRETCHING])
    fill(screen.find(label="New habit"), "Stretch")
    submit(screen.find(label="New habit"))
    assert added.requests[0].json == {"name": "Stretch"}
    assert len(screen.find_all(role="listitem")) == 2
    assert screen.find(label="New habit").value == ""


def test_saves_a_habit_as_done():
    mock_fetch("/api/habits", json=[READING])
    marked = mock_fetch("/api/habits/done", method="POST", json={})
    screen = render(HabitsOnline())
    mock_fetch("/api/habits", json=[{**READING, "done": True, "streak": 5}])
    click(screen.find(role="button", name="Mark Read 10 pages done"))
    assert marked.requests[0].json == {"id": 1}
    assert screen.has(text="5 day streak")


def test_says_when_loading_fails():
    mock_fetch("/api/habits", status=500)
    screen = render(HabitsOnline())
    assert screen.find(role="alert").text == "Could not load your habits: 500 Internal Server Error"


def test_says_when_saving_fails():
    mock_fetch("/api/habits", json=[READING])
    mock_fetch("/api/habits/done", method="POST", status=503)
    screen = render(HabitsOnline())
    click(screen.find(role="button", name="Mark Read 10 pages done"))
    assert screen.find(role="alert").text == "Could not save: 503 Service Unavailable"
