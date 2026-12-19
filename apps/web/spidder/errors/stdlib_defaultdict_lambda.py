from collections import defaultdict


def by_tag(notes):
    tagged = defaultdict(lambda: [])
    for note in notes:
        tagged[note["tag"]].append(note["text"])
    return tagged
