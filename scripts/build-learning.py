"""Rebuild the bilingual reader after editing index.html, i18n.js or the catalog.
Run python3 scripts/build-learning.py with beautifulsoup4 and Node available.
New screenshots should be assigned stable IDs in learning/screens.json.
"""
from bs4 import BeautifulSoup as BS
from pathlib import Path
import os, re, subprocess, json, hashlib, html

os.chdir(Path(__file__).resolve().parents[1])


def evaluate(name, value):
    js = "const fs=require('fs'),vm=require('vm');const ctx={window:{}};process.stdout.write(JSON.stringify(vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';'+process.argv[2],ctx)))"
    return json.loads(subprocess.check_output(["node", "-e", js, name, value]))


t = evaluate("i18n.js", "translations")
cases = evaluate("use-cases-data.js", "window.codexUseCases")
screens = json.loads(Path("learning/screens.json").read_text())
for path in screens["pictures"].values():
    assert Path(path).is_file(), path
data = {}
overview = {}
for lang, dic in t.items():
    doc = BS(Path("index.html").read_text(), "html.parser")
    data[lang] = []
    for n, s in enumerate(
        doc.select("noscript section.section, noscript section.changelog-section"), 0
    ):
        k = s["id"]
        if k == "changelog" and lang == "en":
            import datetime

            date = datetime.date.fromisoformat(doc.select_one("body")["data-updated"])
            s.select_one(".live-date").string = date.strftime("%B %d, %Y")
        for attr in ["data-i18n", "data-i18n-html", "data-i18n-alt"]:
            for e in s.select("[" + attr + "]"):
                if not e.has_attr(attr):
                    continue
                val = dic.get(e[attr])
                if val is None:
                    continue
                if attr.endswith("-alt"):
                    e["alt"] = val
                else:
                    e.clear()
                    e.append(
                        BS(val, "html.parser") if "<" in val or "&" in val else val
                    )
        title = (
            s.select_one("h2")
            .get_text(" ", strip=True)[(2 if n and k != "changelog" else 0) :]
            .strip()
        )
        s.select_one("h2").decompose()
        for tag in s.select("script,style,button,iframe"):
            tag.decompose()
        for e in s.select("a[href]"):
            h = e["href"]
            if h.startswith("images/"):
                im = e.select_one("img")
                if im and re.fullmatch(
                    r"--screen-inset: [.%0-9 ]+;", e.get("style", "")
                ):
                    im["data-focus"] = e["style"]
                e.unwrap()
            elif (
                h.startswith("use-cases.html")
                or "swhan0329.github.io/codex-101/use-cases" in h
            ):
                e["href"] = "#cases"
            elif h.startswith("https://swhan0329.github.io/codex-101/"):
                e["href"] = h[h.index("#") :] if "#" in h else "#guide"
            elif h.startswith("#"):
                e["href"] = "#guide" if h == "#chapter-jumps" else h
            elif not h.startswith("https://"):
                e.unwrap()
            else:
                e["target"] = "_blank"
                e["rel"] = "noopener noreferrer"
        for e in s.select("img"):
            if not e.get("src", "").startswith("images/"):
                e.decompose()
                continue
            key = screens["mapping"][e["src"]]
            b = doc.new_tag("button")
            b.attrs = {
                "class": ["snap"],
                "data-img": key,
                "aria-label": ("확대 · " if lang == "ko" else "Enlarge · ")
                + e.get("alt", ""),
            }
            if e.has_attr("data-focus"):
                b["style"] = e["data-focus"]
            e.wrap(b)
            e["data-src"] = key
            del e["src"]
        for e in s.select("[id]"):
            e["data-anchor"] = e["id"]
        for el in s.find_all():
            for a in list(el.attrs):
                if a == "style" and el.name == "button" and el.has_attr("data-img"):
                    continue
                if a not in [
                    "class",
                    "href",
                    "rel",
                    "target",
                    "alt",
                    "title",
                    "data-anchor",
                    "data-img",
                    "data-src",
                    "colspan",
                    "rowspan",
                    "aria-label",
                    "open",
                ]:
                    del el[a]
            if el.get("class"):
                el["class"] = ["orig-" + q for q in el["class"]]
        for e in s.select("table"):
            w = doc.new_tag("div")
            w["class"] = ["wideTable"]
            e.wrap(w)
        for e in s.select("pre"):
            if not e.text.strip():
                e.decompose()
                continue
            w = doc.new_tag("div")
            w["class"] = ["prebox"]
            e.wrap(w)
            bt = doc.new_tag("button")
            bt["class"] = ["clip"]
            bt.string = "복사" if lang == "ko" else "Copy"
            w.insert(0, bt)
        for e in s.select("details"):
            e.attrs.pop("open", None)
        anchors = [a["data-anchor"] for a in s.select("[data-anchor]")]
        if lang == "en":
            remain = [
                v.strip()[:85]
                for v in s.find_all(string=re.compile("[가-힣]"))
                if v.strip()
            ]
            if any("지속 in Korean" not in v for v in remain):
                print(n, len(remain), remain[:6])
        data[lang].append(
            dict(k=k, title=title, anchors=anchors, body=s.decode_contents().strip())
        )
    overview[lang] = data[lang].pop(0)
    overview[lang]["log"] = data[lang].pop()

    assert len(data[lang]) == 21
    for section in [overview[lang], *data[lang]]:
        section["body"] = re.sub(r"<!--.*?-->", "", section["body"], flags=re.S)
        assert not re.search(r"<script| on[a-z]+=|javascript:", section["body"], re.I)
assert [x["k"] for x in data["ko"]] == [x["k"] for x in data["en"]]
payload = dict(
    articles=data,
    overview=overview,
    pictures=screens["pictures"],
    sizes=screens["sizes"],
)
Path("learning/guide.js").write_text(
    "const guideData = "
    + json.dumps(payload, indent=2, ensure_ascii=False).replace("<", "\\u003c")
    + ";\n"
)


def version(m):
    asset = Path(m[2])
    checksum = hashlib.sha256(asset.read_bytes()).hexdigest()[:12]
    return m[1] + m[2] + "?v=" + checksum + '"'


for filename in ["index.html", "use-cases.html"]:
    p = Path(filename)
    source = p.read_text()
    if filename == "use-cases.html":
        snippets = "\n".join(
            '<article id="'
            + html.escape(x["id"])
            + '"><h2>'
            + html.escape(x["title"])
            + "</h2><p>"
            + html.escape(x["summary"])
            + '</p><a href="'
            + html.escape(x["sourceUrl"])
            + '">원문 보기</a></article>'
            for x in cases
        )
        source = re.sub(
            r"<!-- case-summary -->.*?(?:<!-- /case-summary -->|(?=\n</main>))",
            lambda m: "<!-- case-summary -->\n" + snippets + "\n<!-- /case-summary -->",
            source,
            flags=re.S,
        )
    source = re.sub(
        r'((?:src|href)=")((?:learning/[\w.-]+\.(?:js|css)|use-cases-data\.js|style\.css))(?:\?[^"]*)?"',
        version,
        source,
    )
    p.write_text(source)
print(
    "Bilingual guide built.", len(data["ko"]), "chapters and", len(cases), "use cases."
)
