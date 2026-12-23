"""Builds ../questions.js from every facts-NN.json here. Batch NN gets ids NN*100+1 ... in file order.
To take a fact out, delete it from its JSON (ids after it in that batch shift; shared links to them change).
Run: python questions/build.py   (from 2027-01-ritinys)"""
import json, glob, os, re
here = os.path.dirname(os.path.abspath(__file__))
CATS = {'kainos', 'gamta', 'zmones', 'istorija', 'oras', 'keistenybes'}
out, problems = [], []
for path in sorted(glob.glob(os.path.join(here, 'facts-*.json'))):
    batch = int(re.search(r'facts-(\d+)', path).group(1))
    for i, f in enumerate(json.load(open(path, encoding='utf-8'))):
        f = {'id': batch * 100 + 1 + i, **{k: v for k, v in f.items() if k != 'id'}}
        lt = f.get('lt', {})
        for need, ok in [('cat', f.get('cat') in CATS), ('q', bool(f.get('q'))), ('wrong', len(f.get('wrong', [])) == 2),
                         ('lt.q', bool(lt.get('q'))), ('lt.wrong', len(lt.get('wrong', [])) == 2), ('url', bool(f.get('url')))]:
            if not ok: problems.append(f"{os.path.basename(path)} #{i + 1}: {need}")
        out.append(f)
if problems: raise SystemExit('\n'.join(problems))
body = ',\n'.join('  ' + json.dumps(f, ensure_ascii=False) for f in out)
open(os.path.join(here, '..', 'questions.js'), 'w', encoding='utf-8', newline='\n').write(
"""/*
  The knowledge test. Built by questions/build.py from questions/facts-*.json; edit those, not this.
  Each fact has a question and two wrong answers in English and Lithuanian (lt). The right option is
  answer (or lt.answer) when given, otherwise value. level: easy | hard.
*/
window.FACTS.push(
""" + body + "\n);\n")
print(len(out), 'questions')
