"""Enter one fictional paid expense into the application's blank Excel template."""
import sys
from zipfile import ZipFile
from xml.etree import ElementTree as ET

source, output, day = sys.argv[1:]
ns = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
ET.register_namespace("", ns[1:-1])
ET.register_namespace("r", "http://schemas.openxmlformats.org/officeDocument/2006/relationships")
with ZipFile(source) as template, ZipFile(output, 'w') as result:
    book = ET.fromstring(template.read("xl/workbook.xml"))
    sheet = next(s for s in book.iter(ns + "sheet") if s.get("name") == "Journal")
    rel = sheet.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
    relations = ET.fromstring(template.read("xl/_rels/workbook.xml.rels"))
    target = next(r.get("Target") for r in relations if r.get("Id") == rel)
    sheetpath = target.lstrip("/") if target.startswith("/") else "xl/" + target
    for member in template.infolist():
        data = template.read(member)
        if member.filename == sheetpath:
            xml = ET.fromstring(data)
            values = (day, "Marc Arthur", "Dépense payée", 2800, "Essai Excel coton")
            rows = xml.find(ns + "sheetData")
            row = rows.find(ns + "row[@r='2']")
            if row is None:
                row = ET.SubElement(rows, ns + "row", {"r": "2"})
            for column, value in zip("ABCDE", values):
                cell = row.find(ns + "c[@r='" + column + "2']")
                if cell is None:
                    cell = ET.SubElement(row, ns + "c", {"r": column + "2"})
                if isinstance(value, int):
                    cell.set("t", "n")
                    ET.SubElement(cell, ns + "v").text = str(value)
                else:
                    cell.set("t", "inlineStr")
                    ET.SubElement(ET.SubElement(cell, ns + "is"), ns + "t").text = value
            data = ET.tostring(xml, encoding="utf-8", xml_declaration=True)
        result.writestr(member, data)
