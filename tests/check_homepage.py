"""Regression check: all tool cards must be siblings in the homepage wrapper."""
from html.parser import HTMLParser
from pathlib import Path

class HomepageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.cards = []
        self.void = set("area base br col embed hr img input link meta param source track wbr".split())

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = a.get("class", "").split()
        if "toolrow" in classes:
            self.cards.append(bool(
                len(self.stack) >= 2
                and self.stack[-1][0] == "div"
                and "wrap" in self.stack[-1][1].get("class", "").split()
                and self.stack[-2][0] == "section"
                and self.stack[-2][1].get("id") == "meet"
            ))
        if tag not in self.void:
            self.stack.append((tag, a))

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

if __name__ == "__main__":
    parser = HomepageParser()
    parser.feed((Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf-8"))
    assert len(parser.cards) >= 18, "Missing homepage tools"
    invalid = [i + 1 for i, ok in enumerate(parser.cards) if not ok]
    assert not invalid, f"Tool cards outside the shared wrapper: {invalid}"
    print(f"PASS: all {len(parser.cards)} tool cards are in the responsive wrapper")
