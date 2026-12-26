// Gera o PDF do resultado do teste DISC no próprio navegador (uma página A4).
// jsPDF e as fontes só são carregados quando o resultado aparece.
window.DiscPDF=(()=>{
const HEX={D:'#c94b34',I:'#c9962a',S:'#4a8f5e',C:'#3f75af'};
const INK='#211d18',MUT='#6d6459',GOLD='#a87a35',LINE='#e4dccf',SOFT='#f8f4ec';
let pronto;

const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src));document.head.append(s)});
const imagem=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});

function preparar(){
 if(!pronto){
  pronto=Promise.all([script('js/jspdf.umd.min.js'),script('js/pdf-fontes.js'),imagem('img/logo.png')]).then(r=>r[2]);
  pronto.catch(()=>{pronto=null}); // permite tentar de novo se a internet falhar
 }
 return pronto;
}

// r: {nome,data,perfil,tipo,nomePerfil,desc,fatores:[{f,nome,pct}],fortes,atencao,imagem}
async function gerar(r){
 const logo=await preparar();
 const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
 for(const [n,b] of Object.entries(window.PDF_FONTES)){doc.addFileToVFS(n+'.ttf',b);doc.addFont(n+'.ttf',n,'normal')}
 const W=210,M=18,L=W-2*M,cor=HEX[r.perfil];
 const fonte=(n,t,c)=>{doc.setFont(n,'normal');doc.setFontSize(t);doc.setTextColor(c)};
 // escreve um parágrafo e devolve o y seguinte
 const texto=(s,x,y,larg,n,t,c,entre=1.5)=>{fonte(n,t,c);const l=doc.splitTextToSize(s,larg),h=t*.3528*entre;l.forEach((v,i)=>doc.text(v,x,y+i*h));return y+l.length*h};
 doc.setProperties({title:'Resultado do teste DISC - '+r.nome,author:'Ritiale Nonato'});

 // topo
 doc.setFillColor('#0e0d0b');doc.rect(0,0,W,40,'F');
 doc.setFillColor('#d2a865');doc.rect(0,40,W,.8,'F');
 if(logo)doc.addImage(logo,'PNG',M,9,45,22);
 fonte('Fraunces',15,'#f2ebdf');doc.text('Teste de perfil comportamental',W-M,19,{align:'right'});
 fonte('Manrope',9,'#a89e8f');doc.text('Metodologia DISC',W-M,25.5,{align:'right'});

 // nome e perfil
 let y=texto(r.nome,M,54,L-40,'ManropeBold',11,INK,1.4);
 fonte('Manrope',9,MUT);doc.text(r.data,W-M,54,{align:'right'});
 y+=8;
 fonte('Fraunces',30,cor);doc.text(r.nomePerfil,M,y);
 const lw=doc.getTextWidth(r.nomePerfil+' ');
 fonte('FrauncesItalic',30,GOLD);doc.text(r.tipo,M+lw,y);
 y=texto(r.desc,M,y+9,L,'Manrope',10.5,MUT)+6;

 // quatro fatores
 fonte('Fraunces',15,INK);doc.text('Seus quatro fatores',M,y);y+=9;
 for(const a of r.fatores){
  fonte('ManropeBold',10,INK);doc.text(`${a.f} · ${a.nome}`,M,y);
  doc.setFillColor(LINE);doc.roundedRect(M+42,y-3,L-56,3.4,1.7,1.7,'F');
  if(a.pct>0){doc.setFillColor(HEX[a.f]);doc.roundedRect(M+42,y-3,Math.max(3.4,(L-56)*a.pct/100),3.4,1.7,1.7,'F')}
  fonte('Manrope',10,MUT);doc.text(a.pct+'%',W-M,y,{align:'right'});
  y+=8;
 }
 y+=6;

 // pontos fortes e de atenção
 const cw=(L-10)/2;
 const lista=(t,itens,x,c)=>{fonte('Fraunces',15,INK);doc.text(t,x,y);let k=y+8;
  for(const s of itens){doc.setFillColor(c);doc.circle(x+1.1,k-1.2,1.1,'F');k=texto(s,x+5.5,k,cw-5.5,'Manrope',10,INK,1.4)+2}
  return k};
 y=Math.max(lista('Pontos fortes',r.fortes,M,cor),lista('Pontos de atenção',r.atencao,M+cw+10,'#b3a897'))+4;

 // imagem pessoal
 fonte('Manrope',10.5,INK);
 const li=doc.splitTextToSize(r.imagem,L-16).length*10.5*.3528*1.5;
 doc.setFillColor(SOFT);doc.roundedRect(M,y,L,li+19,4,4,'F');
 fonte('Fraunces',15,GOLD);doc.text('Na sua imagem',M+8,y+10);
 texto(r.imagem,M+8,y+17.5,L-16,'Manrope',10.5,INK);

 // rodapé
 doc.setDrawColor(LINE);doc.line(M,268,W-M,268);
 fonte('ManropeBold',9.5,GOLD);
 doc.textWithLink('Agendar consultoria: WhatsApp (31) 98703-8199',M,275,{url:'https://api.whatsapp.com/send?phone=5531987038199'});
 fonte('Manrope',9.5,MUT);doc.text('ritialevisagista.com.br',W-M,275,{align:'right'});
 texto('Este teste é uma ferramenta de autoconhecimento baseada na metodologia DISC e não substitui uma avaliação profissional.',M,282,L,'Manrope',8,MUT);
 return doc;
}

async function baixar(r){
 const doc=await gerar(r);
 const nome=r.nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase();
 doc.save(`teste-disc-${nome||'resultado'}.pdf`);
}
return {preparar,gerar,baixar};
})();
