"""Extract Japanese vehicle specifications from the MOE Mobility Guidebooks."""

import argparse
import json
import re
import unicodedata
from pathlib import Path

import pymupdf


OUTPUT = Path(__file__).resolve().parents[1] / "mobile/src/features/vehicle/data/catalog/mobility-guide.json"
EDITIONS = {
    "2018-2019": {"month": "2019/06", "url": "https://www.env.go.jp/content/900398917.pdf"},
    "2019-2020": {"month": "2020/03", "url": "https://www.env.go.jp/air/zentai2019-2020.pdf"},
}
POWERTRAINS = {
    "燃料電池自動車": "燃料電池",
    "電気自動車": "電気",
    "天然ガス自動車": "天然ガス",
    "ハイブリッド自動車": "ハイブリッド",
    "プラグインハイブリッド自動車": "プラグインハイブリッド",
    "クリーンディーゼル自動車": "ディーゼル",
    "低燃費かつ低排出ガス認定自動車": "ディーゼル",
}
MAKES = {
    "トヨタ自動車": "トヨタ", "本田技研工業": "Honda", "日産自動車": "日産",
    "ダイハツ工業": "ダイハツ", "マツダ": "マツダ", "三菱自動車工業": "三菱", "スズキ": "スズキ",
    "SUBARU": "スバル", "スバル": "スバル", "富士重工業": "スバル",
    "いすゞ自動車": "いすゞ", "日野自動車": "日野自動車", "三菱ふそうトラック・バス": "三菱ふそう",
    "UDトラックス": "UDトラックス", "ポルシェ": "Porsche", "フォルクスワーゲン": "Volkswagen",
    "ジャガー": "Jaguar", "ランドローバー": "Land Rover", "プジョー": "Peugeot", "DS": "DS",
    "シトロエン": "Citroën", "ALPINA": "BMW ALPINA", "BMW": "BMW", "メルセデス・ベンツ": "Mercedes-Benz",
    "ボルボ": "Volvo", "アウディ": "Audi", "光岡自動車": "光岡自動車",
}
# Explicit splits for source names containing both the model and its trim.
MODEL_NAMES = {
    "Porsche": {name: name for name in ("Panamera", "Cayenne", "Taycan")},
    "Honda": {
        "FIT": "フィット", "INSIGHT": "インサイト", "LEGEND": "レジェンド", "ODYSSEY": "ODYSSEY",
        "VEZEL": "VEZEL", "ヴェゼル": "VEZEL", "CR-V": "CR-V", "GRACE(グレイス)": "グレイス", "JADE": "ジェイド",
        "フィットハイブリッド": "フィット",
        "SHUTTLE": "シャトル", "フリード+": "FREED+", "フリード": "FREED", "ステップワゴン": "ステップワゴン",
    },
    "日産": {
        "リーフ": "リーフ", "ノート": "ノート", "スカイライン": "スカイライン", "エクストレイル": "エクストレイル",
        "セレナ": "セレナ", "デイズ": "DAYZ", "ルークス": "ROOX", "シーマ": "シーマ", "フーガ": "フーガ",
        "NV350 キャラバン": "キャラバン", "NV350キャラバン": "キャラバン", "NT450 アトラス": "NT450 アトラス", "アトラス": "アトラス",
    },
    "トヨタ": {
        "JPN TAXI(ジャパンタクシー)": "JPN TAXI", "プリウス α": "プリウスα", "ランドクルーザープラド": "ランドクルーザー プラド",
        "ダイナ / トヨエース": "ダイナ / トヨエース",
    },
    "マツダ": {
        "MAZDA2": "MAZDA 2", "MAZDA3": "MAZDA 3", "MAZDA6": "6", "フレアワゴン": "フレア ワゴン",
        "フレアクロスオーバー": "フレア クロスオーバー",
    },
    "スズキ": {name: name for name in ("ハスラー", "スペーシア", "ワゴンR", "イグニス", "クロスビー", "スイフト", "ソリオ", "エスクード")},
    "三菱": {
        "i-MiEV(アイ・ミーブ)": "i-MiEV", "デリカD:2": "デリカD:2", "デリカD:5": "デリカD:5", "eK クロス スペース": "eKクロス スペース",
        "eK スペース": "eK SPACE", "eK クロス": "eKクロス", "アウトランダーPHEV": "アウトランダーPHEV",
    },
    "Peugeot": {name: name for name in ("308 SW", "508 SW", "308", "508", "3008", "5008")},
    "Citroën": {"C5 AIRCROSS": "C5 エアクロス", "GRAND C4 SPACETOURER": "グランドC4スペースツアラー",
                "GRAND C4 PICASSO": "グランドC4ピカソ", "C4 PICASSO": "C4ピカソ"},
    "Volkswagen": {
        "e-Golf": "e-Golf", "Golf Touran": "Golf Touran", "Golf Variant": "Golf Variant", "Gol Variant": "Golf Variant",
        "Golf": "Golf", "Passat Alltrack": "Passat Alltrack", "Passat Variant": "Passat Variant", "Sharan": "Sharan",
    },
    "Land Rover": {
        "RANGE ROVER EVOQUE": "レンジローバーイヴォーク", "RANGE ROVER SPORT": "レンジローバースポーツ",
        "RANGE ROVER VELAR": "レンジローバーヴェラール", "RANGE ROVER": "レンジローバー",
        "DISCOVERY SPORT": "ディスカバリースポーツ", "DISCOVERY": "ディスカバリー",
    },
    "Jaguar": {"XF SPORTBRAKE": "XF Sportbrake"},
    "BMW ALPINA": {name: name for name in ("D3", "D4", "D5", "XD3", "XD4")},
    "DS": {"DS 7 CROSSBACK": "7"},
    "いすゞ": {name: name for name in ("エルフ", "フォワード", "ギガ", "エルガミオ", "エルガ", "ガーラ")},
    "日野自動車": {name: name for name in ("レンジャー", "プロフィア", "デュトロ", "セレガ", "ブルーリボン", "レインボー")},
    "UDトラックス": {"Quon ( クオン)": "クオン", "コンドル": "コンドル", "Kazet": "カゼット"},
}
TYPE_CODE = re.compile(r"\s*[\[(]\s*([A-Z0-9]{3}-[A-Z0-9][A-Z0-9-]*(?:\s*改)?)\s*[\])]")
NUMBER = r"\d+(?:\.\d+)?"


def clean(value):
    return " ".join(unicodedata.normalize("NFKC", value or "").split())


def vehicle_name(make, raw_name):
    name = clean(raw_name)
    code_match = TYPE_CODE.search(name)
    code = clean(code_match[1]) if code_match else None
    name = TYPE_CODE.sub("", name).strip()
    if make == "トヨタ" and re.match(r"(?:CT|ES|GS|IS|LC|LS|NX|RC|RX|UX)\d+", name):
        make = "Lexus"
    name = re.sub(r"^(?:日産(?=リーフ)|マツダ\s+(?=タイタン)|いすゞ(?=\S)|日野(?=\S))", "", name)
    if make == "BMW ALPINA":
        name = re.sub(r"^BMW\s*アルピナ\s*", "", name)
    model, trim = name, None
    for alias, canonical in sorted(MODEL_NAMES.get(make, {}).items(), key=lambda item: -len(item[0])):
        if name.casefold().startswith(alias.casefold()):
            model, trim = canonical, name[len(alias):].strip() or None
            break
    return make, model, trim, code


def scalar(value, minimum, maximum):
    return value if re.fullmatch(r"\d+", value) and minimum <= int(value) <= maximum else None


def dimensions(value):
    if not re.fullmatch(r"\d{3,5}\s*×\s*\d{3,5}\s*×\s*\d{3,5}(?:\s*\(\d{3,5}\))?", value):
        return None
    return " × ".join(part.strip() for part in value.split("×")).replace("(", "（").replace(")", "）")


def power(value):
    match = re.match(rf"^({NUMBER})(?:\s*kW)?(?:\s*[(〈\[]({NUMBER})(?:\s*PS)?[)〉\]]|\s*/\s*({NUMBER})\s*PS)?\s*(?=/|$)", value, re.I)
    if not match or not 0 < float(match[1]) < 1500:
        return None
    metric_hp = match[2] or match[3]
    return f"{match[1]} kW" + (f"（{metric_hp} PS）" if metric_hp else "")


def drive(value):
    value = re.sub(r"\s+", "", value)
    if re.search(r"(?:4WD|AWD|四輪駆動|4輪駆動|全輪駆動|4×4)", value, re.I):
        return "4WD"
    if re.search(r"前輪駆動|\bFF\b", value, re.I):
        return "FF"
    if re.search(r"後輪駆動|\bFR\b", value, re.I):
        return "後輪駆動"
    return None


def specifications(labels, column):
    # The two sides of each spread use identical data rows. Apply the labels from the left-hand page.
    fields = {}
    section = None
    for row, value in zip(labels, column):
        section = clean(row[1]) if row[1] is not None else section
        label = clean(row[2] or row[1]).replace(" ", "")
        value = clean(value)
        number = re.sub(r"(?<=\d),(?=\d{3}(?!\d))", "", value)
        if label == "全長×全幅×全高(mm)":
            fields["dimensions"] = dimensions(number)
        elif label == "室内全長×全幅×全高(mm)":
            fields["interior"] = dimensions(number)
        elif label.startswith("重量/車両総重量"):
            fields["weight"] = scalar(number.split("/")[0].strip(), 400, 40000)
        elif label == "乗車定員(人)":
            fields["seats"] = scalar(number, 1, 100)
        elif label == "総排気量(cc)":
            fields["cc"] = scalar(number, 100, 17000)
            if fields["cc"] is None and re.fullmatch(r"\d\.\d{1,3}", number):
                # A few manufacturers entered liters in the cc column.
                fields["cc"] = scalar(str(round(float(number) * 1000)), 100, 17000)
        elif label.startswith("最高出力(kW") and section in {"エンジン", "電動機"}:
            key = "enginePower" if section == "エンジン" else "systemPower"
            measured = power(number)
            if measured:
                fields[key] = measured if key == "enginePower" else f"{measured}（モーター）"
        elif label.startswith("最大トルク(N") and section in {"エンジン", "電動機"}:
            match = re.match(rf"^({NUMBER})(?:\s*N[·・]?m)?\s*(?:[(〈\[]|/|$)", number, re.I)
            if match and 0 < float(match[1]) < 4000:
                key = "torqueEngine" if section == "エンジン" else "torqueMotor"
                fields[key] = f"{match[1]} N·m" + ("（モーター）" if key == "torqueMotor" else "")
        elif label == "トランスミッション" and re.search(r"[A-Za-z0-9ぁ-んァ-ヿ一-龥]", value):
            fields["transmission"] = value
        elif label.startswith("駆動方式、最終減速比"):
            fields["drive"] = drive(value)
    engine_torque, motor_torque = fields.pop("torqueEngine", None), fields.pop("torqueMotor", None)
    fields["peakTorque"] = engine_torque or motor_torque
    return {key: value for key, value in fields.items() if value is not None}


def entries(path, edition):
    with pymupdf.open(path) as document:
        for index, page in enumerate(document):
            heading = re.search(r"■\s*([^\n(]+?自動車)", unicodedata.normalize("NFKC", page.get_text()))
            if not heading or heading[1] not in POWERTRAINS:
                continue
            powertrain = POWERTRAINS[heading[1]]
            tables = page.find_tables().tables
            if len(tables) != 1:
                continue
            rows = tables[0].extract()
            if len(rows) not in {54, 55, 56, 57, 72} or rows[1][1] != "メーカー":
                continue
            for position, column in enumerate(zip(*(row[3:] for row in rows)), 1):
                if entry := vehicle(edition, index + 1, position, powertrain, rows, column):
                    yield entry

            # Some sections end with a short spread and no data on the facing page.
            if index + 1 >= len(document):
                continue
            facing = document[index + 1]
            if "■" in facing.get_text():
                continue
            tables = facing.find_tables().tables
            if len(tables) == 1 and tables[0].row_count == len(rows) and tables[0].col_count == 3:
                for position, column in enumerate(zip(*tables[0].extract()), 1):
                    if entry := vehicle(edition, index + 2, position, powertrain, rows, column):
                        yield entry


def vehicle(edition, page, position, powertrain, labels, column):
    make = MAKES.get(re.sub(r"株式会社|\s", "", clean(column[1])))
    if not make or not column[2] or re.search(r"二輪|原動機付|バイク|ミニカー", clean(column[3])):
        return
    if make == "Porsche" and powertrain == "プラグインハイブリッド":
        # The guide puts combined hybrid power in the engine-only row on several vehicles.
        # Use Porsche's own generation-specific figures instead.
        return
    make, model, trim, code = vehicle_name(make, column[2])
    specs = specifications(labels, column)
    cc = specs.pop("cc", None)
    if not model or not specs.get("dimensions") or not (specs.get("enginePower") or specs.get("systemPower")):
        return
    identifier = f"moe-{edition}-{page}-{position}"
    return [identifier, make, model, trim, code, powertrain, int(cc) / 1000 if cc else None, edition, page, specs]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("guide_2018", type=Path, help="2018–2019 guidebook PDF")
    parser.add_argument("guide_2019", type=Path, help="2019–2020 guidebook PDF")
    args = parser.parse_args()
    vehicles = {}
    for path, edition in zip((args.guide_2018, args.guide_2019), EDITIONS):
        rows_for_edition = list(entries(path, edition))
        if not rows_for_edition:
            parser.error(f"No matching vehicle tables in the {edition} guidebook: {path}")
        for row in rows_for_edition:
            # Keep the first source location for identical figures and preserve each distinct configuration.
            key = json.dumps([*row[1:7], row[9]], ensure_ascii=False, sort_keys=True)
            vehicles.setdefault(key, row)
    rows = sorted(vehicles.values(), key=lambda row: (row[1], row[2], row[7], row[8], row[0]))
    row_text = ",\n".join(json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in rows)
    OUTPUT.write_text(f'{{"editions":{json.dumps(EDITIONS)},\n"vehicles":[\n{row_text}\n]}}\n', encoding="utf-8")
    print(f"{len(rows)} configurations, {len({row[1] for row in rows})} manufacturers")


if __name__ == "__main__":
    main()
