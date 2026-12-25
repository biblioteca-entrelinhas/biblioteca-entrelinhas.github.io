import json, hashlib, shutil, subprocess, tempfile
from urllib.parse import urlsplit
from pathlib import Path
from datetime import date
root=Path(__file__).resolve().parents[1]
meta_path=root/'data/exemplos.json'
meta=json.loads(meta_path.read_text(encoding='utf-8')) if meta_path.exists() else {}
out=root/'_site'
if out.exists(): shutil.rmtree(out)
out.mkdir()
for name in ['index.html','404.html','assets']:
 p=root/name
 if p.is_dir(): shutil.copytree(p,out/name)
 else: shutil.copy2(p,out/name)
(out/'.nojekyll').touch()
(out/'data').mkdir(); (out/'publicacoes').mkdir()
items=[]
roles=['Minha autoria','Minha organização','Minha participação','Sem minha participação']
modes=['Com download','Sem download']
def stamp(p):
 try: return subprocess.check_output(['git','log','-1','--format=%cs','--',str(p.relative_to(root))],cwd=root,stderr=subprocess.DEVNULL,text=True).strip()
 except (OSError,subprocess.CalledProcessError): return ''
def read(p):
 try: return p.read_text(encoding='utf-8-sig')
 except UnicodeDecodeError: return p.read_text(encoding='cp1252')
def slug(p): return hashlib.sha256(p.relative_to(root).as_posix().encode()).hexdigest()[:20]
def weburl(p):
 for line in read(p).splitlines():
  v=line.strip()
  if v.lower().startswith('url='): v=v[4:].strip()
  try:
   u=urlsplit(v)
   if u.scheme in ('http','https') and u.hostname and not u.username and not u.password and not any(c.isspace() for c in v): return v
  except ValueError: pass
 return None

def add(p,category,mode,role):
 ext=p.suffix.lower()
 formats={'.pdf':'pdf','.txt':'texto','.doc':'doc','.docx':'docx','.jpg':'imagem','.jpeg':'imagem','.png':'imagem','.webp':'imagem','.url':'link'}
 if not p.is_file() or ext not in formats: return
 s=slug(p); item=dict(id='auto-'+s,titulo=p.stem.replace('_',' '),autor='',descricao='',temas=[])
 item.update(meta.get(category+'/'+p.name,{}))
 item.update(tipo='livro' if ext=='.txt' and category=='Leituras' else formats[ext],categoria=category,vinculo=role,download=mode=='Com download' and ext!='.url',data=stamp(p) or item.get('data') or date.today().isoformat(),nomeArquivo=p.name)
 if role=='Minha autoria': item['autor']='Anderson Hicher de Paula'
 elif role in roles: item['autor']=''
 if any(x['id']==item['id'] for x in items): item['id']='auto-'+s
 dest='publicacoes/auto-'+s+ext
 if ext=='.url':
  link=weburl(p)
  if not link: print(f'AVISO: link inválido: {p}'); return
  item['link']=link
 elif ext=='.txt':
  item['conteudo']=read(p)
  if item['download']: shutil.copy2(p,out/dest); item['arquivo']=dest
 elif ext in ('.doc','.docx'):
  try:
   with tempfile.TemporaryDirectory() as tmp:
    profile=Path(tmp)/'profile'
    subprocess.run(['libreoffice','-env:UserInstallation='+profile.as_uri(),'--headless','--convert-to','pdf','--outdir',tmp,str(p)],check=True,timeout=180,capture_output=True)
    pdf=Path(tmp)/(p.stem+'.pdf')
    preview='publicacoes/auto-'+s+'.pdf'; shutil.copy2(pdf,out/preview); item['visualizacao']=preview
  except (OSError,subprocess.SubprocessError) as e:
   print(f'AVISO: conversão falhou: {p}: {e}')
   item['erroVisualizacao']=True
  if item['download']: shutil.copy2(p,out/dest); item['arquivo']=dest
 elif ext=='.pdf':
  with p.open('rb') as f:
   if f.read(5)!=b'%PDF-': print(f'AVISO: PDF inválido ignorado: {p}'); return
  shutil.copy2(p,out/dest); item['arquivo']=dest
 else:
  shutil.copy2(p,out/dest); item['arquivo']=dest; item['imagem']=dest
 items.append(item)
for category in ['Filosofia','Teologia','Literatura','Leituras']:
 base=root/'ACERVO'/category
 for role in roles:
  for mode in modes:
   for p in sorted((base/role/mode).glob('*')): add(p,category,mode,role)
 # Compatibilidade: arquivos anteriores não recebem atribuição autoral presumida.
 for mode in modes:
  for p in sorted((base/mode).glob('*')): add(p,category,mode,'Não classificado' if category!='Leituras' else '')
 if category=='Leituras':
  for folder in sorted(base.glob('*')):
   if not folder.is_dir() or folder.name in modes+roles: continue
   txt=next((p for p in sorted(folder.iterdir()) if p.is_file() and p.name.lower()=='texto.txt'),None)
   img=next((p for p in sorted(folder.iterdir()) if p.is_file() and p.stem.lower()=='capa' and p.suffix.lower() in ['.jpg','.jpeg','.png','.webp']),None)
   if not txt or not img: print(f'AVISO: recomendação incompleta: {folder.name}'); continue
   s=slug(folder); dest='publicacoes/auto-'+s+img.suffix.lower(); shutil.copy2(img,out/dest)
   items.append(dict(id='auto-'+s,titulo=folder.name,autor='',descricao=read(txt).strip(),conteudo='',temas=[],tipo='livro',categoria='Leituras',vinculo='',download=False,imagem=dest,data=stamp(txt) or date.today().isoformat()))
(out/'data/catalogo.js').write_text('window.PUBLICACOES = '+json.dumps(items,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print(f'{len(items)} publicações geradas.')
