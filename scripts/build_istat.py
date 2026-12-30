"""Estrae i dati di contesto dalle tavole Istat "Imprese e ICT - Anno 2026".

Uso:
    pip install -r scripts/requirements.txt
    python scripts/build_istat.py percorso/Tavole-ICT-imprese_2026.xlsx

Le tavole si scaricano da:
https://www.istat.it/comunicato-stampa/imprese-e-ict-anno-2026/
"""

import json
import sys
from pathlib import Path

import openpyxl

OUTPUT = Path(__file__).resolve().parent.parent / "src" / "data" / "istat2026.json"

# id usato nell'app -> inizio dell'etichetta Istat (senza spazi iniziali)
SECTORS = {
    "manufacturing": "Attività manifatturiere",
    "construction": "Costruzioni",
    "commerce": "commercio all'ingrosso e al dettaglio",
    "transport": "trasporto e magazzinaggio",
    "accommodation": "alloggio",
    "restaurants": "attività dei servizi di ristorazione",
    "ict": "informatica ed altri servizi",
    "realEstate": "attività immobiliari",
    "professional": "attività professionali, scientifiche e tecniche",
    "businessServices": "noleggio, servizi di supporto alle imprese",
    "travel": "attività dei servizi delle agenzie di viaggio",
    "all": "Totale attività economiche",
}
SIZES = {"10-49": "10-49", "50-99": "50-99", "100-249": "100-249", "250+": "250 e più"}

# indicatore -> tavola (per ognuno serve la prima colonna di valori, tranne la formazione)
INDICATORS = {
    "ai": ("TAVOLA 9a", 1),
    "analytics": ("TAVOLA 7", 1),
    "cloud": ("TAVOLA 8", 1),
    "software": ("TAVOLA 6", 1),
    "ictTraining": ("TAVOLA 11", 4),
}


def normalise(value) -> str:
    return " ".join(str(value or "").replace("\u2019", "'").split())


def read_column(workbook, sheet_name: str, column: int) -> list[tuple[str, float]]:
    sheet = next(ws for ws in workbook if ws.title.strip() == sheet_name)
    return [
        (normalise(row[0]), row[column])
        for row in sheet.iter_rows(values_only=True)
        if row and len(row) > column and row[0] and isinstance(row[column], (int, float))
    ]


def pick(rows: list[tuple[str, float]], label: str) -> float:
    matches = [value for name, value in rows if name.startswith(label)]
    if len(matches) != 1:
        raise ValueError(f"Attesa una riga per {label!r}, trovate {len(matches)}")
    return round(matches[0], 1)


def main(path: str) -> None:
    workbook = openpyxl.load_workbook(path, read_only=True, data_only=True)
    result = {
        "source": "Istat, Imprese e ICT - Anno 2026",
        "url": "https://www.istat.it/comunicato-stampa/imprese-e-ict-anno-2026/",
        "published": "2026-12-15",
        "sectors": {key: {} for key in SECTORS},
        "sizes": {key: {} for key in SIZES},
    }
    for indicator, (sheet, column) in INDICATORS.items():
        rows = read_column(workbook, sheet, column)
        for group, labels in (("sectors", SECTORS), ("sizes", SIZES)):
            for key, label in labels.items():
                result[group][key][indicator] = pick(rows, label)
    OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Scritto {OUTPUT}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
