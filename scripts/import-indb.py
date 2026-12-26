"""Convert the Anuvaad INDB 2024.11 workbook to the app's compact food catalog.
Download the workbook from https://www.anuvaad.org.in/indian-nutrient-databank/
and run: python3 scripts/import-indb.py /path/to/Anuvaad_INDB_2024.11.xlsx
"""
import json, sys, zipfile, xml.etree.ElementTree as ET
from pathlib import Path
ns = {'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
tag = '{' + ns['m'] + '}'
with zipfile.ZipFile(sys.argv[1]) as z:
    strings = [''.join(t.text or '' for t in x.iter(tag+'t')) for x in ET.fromstring(z.read('xl/sharedStrings.xml'))]
    root = ET.fromstring(z.read('xl/worksheets/sheet1.xml'))
rows = []
for row in root.findall('.//m:row', ns):
    cells = {}
    for cell in row:
        v = cell.find('m:v', ns)
        if v is None or v.text is None: continue
        col = ''.join(c for c in cell.attrib['r'] if c.isalpha())
        cells[col] = strings[int(v.text)] if cell.attrib.get('t') == 's' else v.text
    rows.append(cells)
header = rows.pop(0)
columns = {name: col for col, name in header.items()}
fields = {'calories':'energy_kcal','protein':'protein_g','carbs':'carb_g','fat':'fat_g',
          'fiber':'fibre_g','sodium':'sodium_mg','calcium':'calcium_mg','iron':'iron_mg','potassium':'potassium_mg',
          'sugar':'freesugar_g','saturatedFat':'sfa_mg','cholesterol':'cholesterol_mg',
          'magnesium':'magnesium_mg','zinc':'zinc_mg','folate':'folate_ug','vitaminC':'vitc_mg'}
foods = []
for row in rows:
    if not row.get(columns['food_code']) or not row.get(columns['food_name']): continue
    food = {'code':row[columns['food_code']], 'name':row[columns['food_name']].strip()}
    for key, field in fields.items():
        try: food[key] = round(float(row[columns[field]]), 3)
        except (KeyError, ValueError): pass
    if all(k in food for k in ['calories','protein','carbs','fat']): foods.append(food)
Path('indb-foods.js').write_text('// Anuvaad Indian Nutrient Databank 2024.11, values per 100 g. See README.\nwindow.INDB_FOODS=' + json.dumps(foods, ensure_ascii=False, separators=(',',':')) + ';\n')
print('Imported', len(foods), 'foods')
