import json, hashlib, shutil, subprocess
from pathlib import Path
from datetime import date
root=Path(__file__).resolve().parents[1]
meta=json.loads((root/'data/exemplos.json').read_text(encoding='utf-8'))
out=root/'_site'
if out.exists(): shutil.rmtree(out)
out.mkdir()
for name in ['index.html','404.html','.nojekyll','assets']:
 p=root/name
 if p.is_dir(): shutil.copytree(p,out/name)
 else: shutil.copy2(p,out/name)
(out/'data').mkdir(); (out/'publicacoes').mkdir()
items=[]
for category in ['Filosofia','Teologia','Literatura','Leituras']:
 for mode in ['Com download','Sem download']:
  for p in sorted((root/'ACERVO'/category/mode).iterdir()):
   if not p.is_file() or p.suffix.lower() not in ['.pdf','.txt']: continue
   key=category+'/'+p.name
   slug=hashlib.sha256(p.relative_to(root).as_posix().encode()).hexdigest()[:20]
   try: stamp=subprocess.check_output(['git','log','-1','--format=%cs','--',str(p.relative_to(root))],cwd=root,stderr=subprocess.DEVNULL,text=True).strip()
   except (OSError,subprocess.CalledProcessError): stamp=''
   item=dict(id='auto-'+slug,titulo=p.stem.replace('_',' '),autor='',descricao='',temas=[],tipo='pdf' if p.suffix.lower()=='.pdf' else ('livro' if category=='Leituras' else 'texto'))
   item.update(meta.get(key,{}))
   item.update(categoria=category,download=mode=='Com download',data=stamp or item.get('data') or date.today().isoformat(),nomeArquivo=p.name)
   if any(x['id']==item['id'] for x in items): item['id']='auto-'+slug
   if p.suffix.lower()=='.pdf':
    if p.open('rb').read(5)!=b'%PDF-': raise ValueError(f'PDF inválido: {p.name}')
    dest='publicacoes/auto-'+slug+'.pdf'; shutil.copy2(p,out/dest); item['arquivo']=dest
   else:
    try: item['conteudo']=p.read_text(encoding='utf-8-sig')
    except UnicodeDecodeError: item['conteudo']=p.read_text(encoding='cp1252')
   items.append(item)
(out/'data/catalogo.js').write_text('window.PUBLICACOES = '+json.dumps(items,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print(f'{len(items)} publicações geradas.')
