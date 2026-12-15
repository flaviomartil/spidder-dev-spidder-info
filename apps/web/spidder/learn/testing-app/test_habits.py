from spidder.testing import Screen, click, render, wait

from habits import Habits


def mark_done(screen: Screen, name: str):
    click(screen.find(role="button", name=f"Mark {name} done"))


def test_shows_todays_habits():
    screen = render(Habits())
    assert screen.find(role="heading").text == "Today"
    assert screen.find(text="1 of 3 habits done").tag == "p"
    assert len(screen.find_all(role="listitem")) == 3


def test_marking_a_habit_done_grows_its_streak():
    screen = render(Habits())
    mark_done(screen, "Read 10 pages")
    assert screen.find(text="5 day streak").tag == "span"
    assert screen.find(text="2 of 3 habits done").tag == "p"
    assert screen.find(role="button", name="Mark Read 10 pages done").disabled


def test_show_remaining_hides_what_is_done():
    screen = render(Habits())
    click(screen.find(role="button", name="Show remaining"))
    assert len(screen.find_all(role="listitem")) == 2
    assert not screen.has(text="Walk outside")
    click(screen.find(role="button", name="Show all"))
    assert screen.has(text="Walk outside")


def test_says_when_everything_is_done():
    screen = render(Habits())
    assert not screen.has(text="Everything is done. See you tomorrow.")
    mark_done(screen, "Read 10 pages")
    mark_done(screen, "Practise Python")
    assert screen.has(text="Everything is done. See you tomorrow.")


def test_a_new_day_opens_every_habit_and_keeps_streaks():
    screen = render(Habits())
    mark_done(screen, "Read 10 pages")
    click(screen.find(role="button", name="New day"))
    assert screen.find(text="0 of 3 habits done").tag == "p"
    assert screen.has(text="5 day streak")
    assert not screen.find(role="button", name="Mark Read 10 pages done").disabled


def test_cheers_for_three_seconds():
    screen = render(Habits())
    mark_done(screen, "Read 10 pages")
    assert screen.find(role="status").text == "Nice! Your streak grew."
    wait(2.9)
    assert screen.has(role="status")
    wait(0.1)
    assert not screen.has(role="status")
