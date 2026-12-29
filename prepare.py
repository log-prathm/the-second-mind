import json
from pathlib import Path

root = Path(__file__).resolve().parent
events = json.loads((root / "events.json").read_text(encoding="utf-8"))
assert len({e["id"] for e in events}) == len(events)
for event in events:
    sources = {s["id"] for s in event["sources"]}
    assert sources and event["timeline"]
    for figure in event.get("figures", []):
        assert figure["sources"] and set(figure["sources"]) <= sources, figure
        assert figure["columns"] and all(len(row) == len(figure["columns"]) for row in figure["rows"]), figure
    for artifact in event.get("artifacts", []):
        assert artifact["source"] in sources and artifact["title"] and artifact["locator"], artifact
    for beat in event["timeline"]:
        assert beat["date"] and beat["sources"] and set(beat["sources"]) <= sources, beat
(root / "evidence.js").write_text("const dossiers=" + json.dumps(events, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print(len(events), "events", sum(len(e["timeline"]) for e in events), "dated entries", sum(len(e["sources"]) for e in events), "source notes")
