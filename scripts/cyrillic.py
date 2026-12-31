"""Build our 8/10-pixel Cyrillic companion. Run from the project root with fonttools[woff]."""

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

glyphs = {}


def shape(ch, data):
    glyphs[ch] = data.split()


shape("г", "####### ####### " + "##..... " * 6)
shape("н", "##...## " * 3 + "####### " * 2 + "##...## " * 3)
shape("о", ".#####. ####### " + "##...## " * 4 + "####### .#####.")
shape("п", "####### ####### " + "##...## " * 6)
shape("р", "######. ####### " + "##...## " * 4 + "####### ######. ##..... ##.....")
shape("т", "######## ######## " + "...##... " * 6)
shape("х", "##...## ##...## .##.##. ..###.. ..###.. .##.##. ##...## ##...##")
shape("а", ".#####. ####### .....## .###### ##...## ##...## ####### .####.#")
shape("б", "..##### .#####. ##..... ######. ##...## ##...## ####### .#####.")
shape("в", "######. ####### ##...## ######. ######. ##...## ####### ######.")
shape(
    "д",
    "..######. ..######. ..##..##. ..##..##. .##...##. .##...##. ######### ######### ##.....## ##.....##",
)
shape("е", ".#####. ####### ##...## ####### ####### ##..... ######. .#####.")
shape("з", "######. ####### .....## ..####. ..####. .....## ####### ######.")
shape("и", "##...## ##...## ##..### ##.#### ####.## ###..## ##...## ##...##")
shape("к", "##...## ##..##. ##.##.. #####.. #####.. ##.##.. ##..##. ##...##")
shape("л", "..##### .###### .##..## .##..## .##..## .##..## ###..## ##...##")
shape(
    "м",
    "##.....## ###...### ####.#### ##.###.## ##..#..## ##.....## ##.....## ##.....##",
)
shape("с", ".#####. ####### ##..... ##..... ##..... ##..... ####### .#####.")
shape(
    "у",
    "##...## ##...## ##...## ##...## ##...## ####### .###### .....## .###### .#####.",
)
shape(
    "ф",
    "....##.... ....##.... .########. ########## ##..##..## ##..##..## ##..##..## ##..##..## ########## .########. ....##.... ....##....",
)
shape(
    "ц",
    "##...##. ##...##. ##...##. ##...##. ##...##. ##...##. ######## ######## ......## ......##",
)
shape("ч", "##...## ##...## ##...## ####### .###### .....## .....## .....##")
shape("ш", "##..##..## " * 6 + "########## ##########")
shape("щ", "##..##..##. " * 6 + "########### ########### .........## .........##")
shape("ь", "##..... ##..... ######. ####### ##...## ##...## ####### ######.")
glyphs["ы"] = [r + ".##" for r in glyphs["ь"]]
glyphs["ъ"] = ["##" + r if i < 2 else ".." + r for i, r in enumerate(glyphs["ь"])]
shape("э", "######. ####### .....## ..##### ..##### .....## ####### ######.")
shape(
    "ю",
    "##...####. ##..###### ##..##..## ######..## ######..## ##..##..## ##..###### ##...####.",
)
shape("я", ".###### ####### ##...## ##...## .###### ..##.## .##..## ##...##")
shape(
    "ж",
    "##..##..## .##.##.##. ..######.. ...####... ...####... ..######.. .##.##.##. ##..##..##",
)
breve = [".##.##.", "..###..", "......."]
dots = [".##.##.", ".##.##.", "......."]
glyphs["й"] = breve + glyphs["и"]
glyphs["ё"] = dots + glyphs["е"]
descenders = set("друфцщ")
for ch, grid in list(glyphs.items()):
    if ch in "йё":
        continue
    cap = grid[:3] + [grid[2]] + grid[3:5] + [grid[4]] + grid[5:]
    glyphs[ch.upper()] = cap
shape(
    "А",
    "..###.. .#####. ##...## ##...## ##...## ####### ####### ##...## ##...## ##...##",
)
shape(
    "Б",
    "####### ####### ##..... ##..... ######. ####### ##...## ##...## ####### ######.",
)
shape(
    "Е",
    "####### ####### ##..... ##..... ######. ######. ##..... ##..... ####### #######",
)
shape(
    "Р",
    "######. ####### ##...## ##...## ##...## ####### ######. ##..... ##..... ##.....",
)
shape(
    "У",
    "##...## ##...## ##...## ##...## .##.##. .#####. ...##.. ..##... .###... ###....",
)
glyphs["Й"] = breve + glyphs["И"]
glyphs["Ё"] = dots + glyphs["Е"]

unit = 75
font = FontBuilder(1400, isTTF=True)
names = {ord(ch): f"uni{ord(ch):04X}" for ch in glyphs}
out = {".notdef": TTGlyphPen(None).glyph()}
metrics = {".notdef": (600, 0)}
for ch, grid in glyphs.items():
    name = names[ord(ch)]
    pen = TTGlyphPen(None)
    height = len(grid) - (2 if ch in descenders or ch in "ДЦЩФ" else 0)
    assert all(len(row) == len(grid[0]) for row in grid), ch
    for j, row in enumerate(grid):
        y = (height - j) * unit
        for x, mark in enumerate(row):
            if mark != "#" or (x and row[x - 1] == "#"):
                continue
            end = (row + ".").index(".", x) * unit
            pen.moveTo((x * unit, y))
            pen.lineTo((end, y))
            pen.lineTo((end, y - unit))
            pen.lineTo((x * unit, y - unit))
            pen.closePath()
    out[name] = pen.glyph()
    metrics[name] = ((len(grid[0]) + 1) * unit, 0)
font.setupGlyphOrder(list(out))
font.setupCharacterMap(names)
font.setupGlyf(out)
font.setupHorizontalMetrics(metrics)
font.setupHorizontalHeader(ascent=1125, descent=-375)
font.setupNameTable(
    {
        "familyName": "Ultra Cyrillic",
        "styleName": "Regular",
        "psName": "UltraCyrillic-Regular",
        "fullName": "Ultra Cyrillic Regular",
    }
)
font.setupOS2(
    sTypoAscender=1125, sTypoDescender=-375, usWinAscent=1125, usWinDescent=375
)
font.setupPost()
font.font.flavor = "woff2"
font.save("src/assets/ultra-cyrillic.woff2")
