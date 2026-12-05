"""Build the app's offline vehicle catalog from MLIT files."""

import argparse
import hashlib
import json
import re
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path, PurePosixPath
from urllib.request import urlopen

NS = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "mobile/src/features/vehicle/data/catalog"

MAKE_ALIASES = {
    "acura": "Acura", "abarth": "Abarth", "alfa romeo": "Alfa Romeo", "アバルト": "Abarth",
    "アルファロメオ": "Alfa Romeo", "audi": "Audi", "bmw": "BMW", "benz": "Mercedes-Benz",
    "citroen": "Citroën", "citroën": "Citroën", "シトロエン": "Citroën",
    "daihatsu": "ダイハツ", "ds": "DS", "fiat": "Fiat", "フィアット": "Fiat",
    "honda": "Honda", "ホンダ輸入車": "Honda", "ホンダ": "Honda", "jaguar": "Jaguar",
    "ジャガー": "Jaguar", "jeep": "Jeep", "land rover": "Land Rover", "ランドローバー": "Land Rover",
    "lexus": "Lexus", "レクサス": "Lexus", "mazda": "マツダ", "マツダ輸入": "マツダ",
    "mercedes-benz": "Mercedes-Benz", "mercrdes-benz": "Mercedes-Benz",
    "メルセデスベンツ": "Mercedes-Benz", "メルセデス・ベンツ": "Mercedes-Benz",
    "mitsubishi": "三菱", "三菱・輸入": "三菱", "三菱輸入": "三菱",
    "nissan": "日産", "nissan mt": "日産", "ニッサンmt": "日産", "peugeot": "Peugeot",
    "プジョー": "Peugeot", "porsche": "Porsche", "ポルシェ": "Porsche", "renault": "Renault",
    "ルノー": "Renault", "subaru": "スバル", "suzuki": "スズキ", "スズキ輸入": "スズキ",
    "toyota": "トヨタ", "トヨタ輸入": "トヨタ", "volkswagen": "Volkswagen", "vw": "Volkswagen",
    "volvo": "Volvo", "ボルボ": "Volvo", "mini": "MINI",
}
JP_FUEL = {"gasoline": "ガソリン", "diesel": "ディーゼル", "lpg": "LPG"}

# These names wrap across lines in some editions. Other multiline cells list separate models.
WRAPPED_MODEL_NAMES = {"NV200 バネット", "フレア クロスオーバー"}


def clean(value):
    return " ".join(unicodedata.normalize("NFKC", value or "").split())


def model_names(value):
    joined = clean(value)
    if joined in WRAPPED_MODEL_NAMES:
        return [joined]
    return [name for line in value.splitlines() if (name := clean(line))]


def manufacturer(name):
    name = clean(name)
    return MAKE_ALIASES.get(name.casefold(), name)


def liters(value):
    try:
        amount = float(value)
        return round(amount, 3) if 0 < amount < 20 else None
    except (ValueError, TypeError):
        return None


def sheets(archive):
    workbook = ET.fromstring(archive.read("xl/workbook.xml"))
    relations = ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
    targets = {
        item.attrib["Id"]: str(PurePosixPath("xl", item.attrib["Target"]))
        for item in relations
    }
    relation = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
    for sheet in workbook.findall("./s:sheets/s:sheet", NS):
        target = targets[sheet.attrib[relation]].lstrip("/")
        if sheet.attrib.get("state", "visible") == "visible":
            yield sheet.attrib["name"], ET.fromstring(archive.read(target))


def shared_strings(archive):
    root = ET.fromstring(archive.read("xl/sharedStrings.xml"))
    # Only the main cell text is read. Japanese phonetic strings are separate XML elements.
    return ["".join(t.text or "" for t in item.findall("./s:t", NS) + item.findall("./s:r/s:t", NS)) for item in root]


def cells(row, strings):
    for cell in row.findall("./s:c", NS):
        column = re.match(r"[A-Z]+", cell.attrib["r"]).group()
        if column in {"B", "C", "D", "G"}:
            value = cell.findtext("./s:v", namespaces=NS)
            if value is not None:
                yield column, strings[int(value)] if cell.attrib.get("t") == "s" else value


def jp_catalog(sources):
    unique = {}
    for path in sources:
        _, listed_year, fuel, _ = path.stem.split("-")
        with zipfile.ZipFile(path) as archive:
            strings = shared_strings(archive)
            for sheet_name, sheet in sheets(archive):
                make = manufacturer(sheet_name.partition("_")[0])
                models = []
                for row in sheet.findall("./s:sheetData/s:row", NS):
                    values = dict(cells(row, strings))
                    code = re.sub(r"\s", "", clean(values.get("D")))
                    size = liters(values.get("G"))
                    # Rows after a merged model-name cell inherit that model's name.
                    if not re.fullmatch(r"[A-Z0-9]{3}-[A-Z0-9][A-Z0-9-]+", code) or size is None:
                        continue
                    names = values.get("C") or values.get("B")
                    if names:
                        models = model_names(names)
                    # The second character is the MLIT fuel/hybrid classification.
                    powertrain = {
                        "A": "ハイブリッド" if fuel == "gasoline" else "LPGハイブリッド",
                        "C": "ディーゼルハイブリッド", "L": "プラグインハイブリッド",
                        "M": "ディーゼルプラグインハイブリッド",
                    }.get(code[1], JP_FUEL[fuel])
                    for model in models:
                        prefix = next((prefix for prefix in (make, sheet_name) if model.casefold().startswith(prefix.casefold() + " ")), None)
                        model = model[len(prefix):].strip() if prefix else model
                        key = (make, model, code, powertrain, size)
                        unique[key] = max(unique.get(key, 0), int(listed_year))
    return [
        (make, model, [f"mlit-{hashlib.sha256('|'.join(map(str, key)).encode()).hexdigest()[:16]}",
                       None, code, powertrain, size, None, year])
        for key, year in unique.items()
        for make, model, code, powertrain, size in [key]
    ]


def write_catalog(name, entries):
    grouped = defaultdict(lambda: defaultdict(list))
    for make, model, fields in sorted(entries, key=lambda entry: (entry[0], entry[1], entry[2][0])):
        grouped[make][model].append(fields)
    assert len(entries) > 0
    assert len({fields[0] for _, _, fields in entries}) == len(entries)
    destination = OUTPUT / f"{name}.json"
    lines = [
        f"{json.dumps(make, ensure_ascii=False)}:{json.dumps(models, ensure_ascii=False, separators=(',', ':'))}"
        for make, models in grouped.items()
    ]
    destination.write_text("{\n" + ",\n".join(lines) + "\n}\n", encoding="utf-8")
    print(f"{name}: {len(grouped)} manufacturers, {sum(map(len, grouped.values()))} models, {len(entries)} configurations ({destination.stat().st_size} bytes)")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_dir", type=Path, help="Folder containing the MLIT source workbooks.")
    parser.add_argument("--download", action="store_true", help="Download the public source files listed in vehicle-catalog-sources.json.")
    args = parser.parse_args()
    manifest = json.loads(Path(__file__).with_name("vehicle-catalog-sources.json").read_text(encoding="utf-8"))
    if args.download:
        args.source_dir.mkdir(parents=True, exist_ok=True)

        def download(entry):
            name, url = entry
            destination = args.source_dir / name
            if not destination.exists():
                with urlopen(url, timeout=45) as response:
                    destination.write_bytes(response.read())

        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(download, manifest.items()))
    missing = [name for name in manifest if not (args.source_dir / name).is_file()]
    if missing:
        parser.error(f"Missing source files: {', '.join(missing)}. Use --download to retrieve them.")
    write_catalog("mlit", jp_catalog(args.source_dir / name for name in manifest if name.endswith(".xlsx")))


if __name__ == "__main__":
    main()
