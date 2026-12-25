"use strict";
const $ = (s) => document.querySelector(s);
const el = (tag, cls, txt) => {const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const items = (Array.isArray(window.PUBLICACOES)?window.PUBLICACOES:[]).filter(x=>x && x.id && x.titulo && ["Filosofia","Teologia","Literatura","Leituras"].includes(x.categoria) && ["pdf","texto","livro"].includes(x.tipo));
const normal = s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const types={pdf:"PDF",texto:"Texto",livro:"Livro"};
const symbols={Filosofia:"Φ",Teologia:"✦",Literatura:"¶",Leituras:"≋"};
const date = s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return "";return s.split("-").reverse().join("/")};
const safeAsset = s => typeof s==="string" && /^publicacoes\/[a-zA-Z0-9._-]+\.pdf$/i.test(s) && !s.includes("..");
const safeHTML=s=>typeof s==="string"&&/^publicacoes\/[a-zA-Z0-9._-]+\.html$/i.test(s)&&!s.includes("..");
const safeWeb = s=>{try {const u=new URL(s);return u.protocol==="https:"?u.href:null;}catch{return null}};
let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem("entrelinhas-favoritos")||"[]"));}catch{}
let state={category:"Todos",format:"Todos",search:"",sort:"recent",saved:false};let lastFocus=null;let openId=null;
const current=()=>items.filter(p=>(state.category==="Todos"||p.categoria===state.category)&&(state.format==="Todos"||p.tipo===state.format)&&(!state.saved||favorites.has(p.id))&&normal([p.titulo,p.autor,p.descricao,p.categoria,...(Array.isArray(p.temas)?p.temas:[])].join(" ")).includes(normal(state.search))).sort((a,b)=>state.sort==="title"?a.titulo.localeCompare(b.titulo,"pt-BR"):state.sort==="old"?String(a.data).localeCompare(String(b.data)):String(b.data).localeCompare(String(a.data)));
function updateFavorites(){
 const count=items.filter(x=>favorites.has(x.id)).length;
 $("#saved-count").textContent=count;$("#saved-count").hidden=count===0;
 try{localStorage.setItem("entrelinhas-favoritos",JSON.stringify([...favorites]));}catch{}
}
function toggleFavorite(id){if(favorites.has(id))favorites.delete(id);else favorites.add(id);updateFavorites();render();if(openId===id)renderReaderActions(items.find(x=>x.id===id));}
function createCard(p){
 const article=el("article","card"); const cover=el("div","cover "+p.categoria);const title=el("div","cover-text");title.append(el("small",null,p.categoria),document.createTextNode(p.capa||p.titulo)); cover.append(title,el("span","cover-symbol",symbols[p.categoria]));article.append(cover);
 const body=el("div","card-body");const top=el("div","card-top");top.append(el("span","type",types[p.tipo]),el("span",null,date(p.data)));const h=el("h3",null,p.titulo); const author=el("p","author",p.autor||"");
 const desc=el("p","desc",p.descricao||"");const footer=el("div","card-footer");const read=el("button","read",p.tipo==="livro"?"Ver recomendação ↗":"Ler publicação ↗");read.type="button";read.onclick=()=>openReader(p.id);
 const access=el("span","access"+(p.tipo!=="livro"&&!p.download?" restricted":""),p.download?"↓ Download liberado":p.tipo==="livro"?"Recomendação":"◉ Leitura no site");
 const fav=el("button","fav"+(favorites.has(p.id)?" active":""),favorites.has(p.id)?"♥":"♡");fav.type="button";fav.setAttribute("aria-label",(favorites.has(p.id)?"Retirar da lista: ":"Salvar na lista: ")+p.titulo);fav.setAttribute("aria-pressed",String(favorites.has(p.id)));fav.onclick=()=>toggleFavorite(p.id);
 footer.append(read,access,fav);body.append(top,h,author,desc,footer);article.append(body);return article;
}
function render(){
 const visible=current();$("#cards").replaceChildren(...visible.map(createCard));$("#result-count").textContent=visible.length+" "+(visible.length===1?"publicação":"publicações");$("#empty").hidden=visible.length>0;$("#saved-banner").hidden=!state.saved;$("#open-saved").setAttribute("aria-pressed",String(state.saved));
 document.querySelectorAll("[data-filter]").forEach(b=>{let yes=b.dataset.filter===state.category;b.classList.toggle("active",yes);b.setAttribute("aria-pressed",String(yes));});
}
function reset(){state={category:"Todos",format:"Todos",search:"",sort:"recent",saved:false};$("#search").value="";$("#format").value="Todos";$("#sort").value="recent";render();}
function category(value,scroll=true){state.category=value;state.saved=false;render();if(scroll)$("#acervo").scrollIntoView({behavior:"smooth"});}
function downloadText(p){const blob=new Blob([p.titulo+"\n"+(p.autor||"")+"\n\n"+(p.conteudo||"")],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=el("a");a.href=url;a.download=p.nomeArquivo||p.id.replace(/[^\w-]/g,"_")+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function renderReaderActions(p){
 const actions=$("#reader-actions");actions.replaceChildren();const msg=el("span","access"+(!p.download&&p.tipo!=="livro"?" restricted":""),p.download?"↓ Download autorizado":p.tipo==="livro"?"Indicação de leitura":p.sansAI?"◉ Leitura com Sans AI":"◉ Disponível para leitura");
 const buttons=el("div","group");if(p.download===true && p.sansAI!==true && p.tipo==="pdf" && safeAsset(p.arquivo)){const a=el("a","button primary","↓ Baixar PDF");a.href=p.arquivo;a.download=p.nomeArquivo||p.arquivo.split("/").pop();buttons.append(a);const open=el("a","button secondary","Abrir PDF");open.href=p.arquivo;open.target="_blank";open.rel="noopener noreferrer";buttons.append(open);}
 if(p.download===true&&p.sansAI!==true&&(p.tipo==="texto"||p.tipo==="livro")){const b=el("button","button primary","↓ Baixar texto");b.onclick=()=>downloadText(p);buttons.append(b);}
 const save=el("button","button secondary",favorites.has(p.id)?"♥ Salvo":"♡ Salvar");save.onclick=()=>toggleFavorite(p.id);buttons.append(save);actions.append(msg,buttons);
}
function openReader(id,fromHash=false){
 const p=items.find(x=>x.id===id);if(!p)return; if(!$("#reader").open)lastFocus=document.activeElement;openId=p.id;
 $("#reader-category").textContent=p.categoria+" · "+types[p.tipo];$("#reader-title").textContent=p.titulo;$("#reader-meta").textContent=[p.autor,date(p.data)].filter(Boolean).join(" · ");renderReaderActions(p);
 const content=$("#reader-content");content.replaceChildren();
 if(p.sansAI===true && !p.download && p.tipo!=="livro"){content.append(el("p","reader-notice","Sans AI: conversão declarada. A pesquisa, seleção de texto e leitores de tela podem não funcionar nesta publicação."));}
 if(p.tipo==="pdf"){
   if(safeAsset(p.arquivo)){const f=el("iframe");f.title="Leitor PDF — "+p.titulo;f.src=p.arquivo+(p.download?"#view=FitH":"#toolbar=0&navpanes=0&view=FitH");content.append(f);if(p.download){const note=el("p","reader-book","Se seu navegador não exibir o PDF, use “Abrir PDF” ou “Baixar PDF” acima.");content.append(note);}}
   else content.append(el("p","reader-book","O arquivo PDF ainda não foi cadastrado."));
 } else if(p.sansAI===true&&p.tipo==="texto"&&!p.download){
   if(safeHTML(p.arquivo)){const f=el("iframe");f.title="Leitura Sans AI — "+p.titulo;f.setAttribute("sandbox","");f.src=p.arquivo;content.append(f);}else content.append(el("p","reader-book","O HTML protegido ainda não foi cadastrado."));
 } else {
   const box=el("article",p.tipo==="livro"?"reader-book":("reader-text"+(p.formato==="poesia"?" poetry":"")));if(p.tipo==="livro"){box.append(el("h3",null,"Sobre a leitura"),el("p",null,p.descricao||""));}const details=el("div",p.tipo==="livro"?"reader-text":null,p.conteudo||"");box.append(details);
   if(p.tipo==="livro"&&safeWeb(p.link)){const a=el("a","button primary","Consultar referência ↗");a.href=safeWeb(p.link);a.target="_blank";a.rel="noopener noreferrer";box.append(a);}content.append(box);
 }
 if(!$("#reader").open)$("#reader").showModal();document.body.style.overflow="hidden";
 if(!fromHash)history.pushState(null,"","#ler/"+encodeURIComponent(p.id));
}
function closeReader(){if($("#reader").open)$("#reader").close();}
$("#reader").addEventListener("close",()=>{openId=null;$("#reader-content").replaceChildren();document.body.style.overflow="";if(location.hash.startsWith("#ler/"))history.replaceState(null,"","#acervo");if(lastFocus?.isConnected)lastFocus.focus();});
$("#close-reader").onclick=closeReader;
$("#reader").addEventListener("click",e=>{if(e.target===$("#reader"))closeReader()});
function handleHash(){if(location.hash.startsWith("#ler/")){try{openReader(decodeURIComponent(location.hash.slice(5)),true)}catch{}}else if($("#reader").open)closeReader();}
window.addEventListener("hashchange",handleHash);window.addEventListener("popstate",handleHash);
document.querySelectorAll("[data-category]").forEach(button=>button.addEventListener("click",()=>category(button.dataset.category)));
document.querySelectorAll("[data-nav]").forEach(a=>a.addEventListener("click",()=>category(a.dataset.nav,false)));
document.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>category(b.dataset.filter,false));
$("#search").oninput=e=>{state.search=e.target.value;render()};$("#format").onchange=e=>{state.format=e.target.value;render()};$("#sort").onchange=e=>{state.sort=e.target.value;render()};$("#reset").onclick=reset;
$("#open-saved").onclick=()=>{state.saved=!state.saved;state.category="Todos";state.format="Todos";state.search="";$("#search").value="";$("#format").value="Todos";render();$("#acervo").scrollIntoView({behavior:"smooth"})};$("#clear-saved-mode").onclick=()=>{state.saved=false;render()};
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#search").focus();}});
updateFavorites();render();handleHash();
