'use strict';
const one = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const whatsapp = message => 'https://wa.me/5591992200880?text=' + encodeURIComponent(message);
all('[data-chat]').forEach(link => link.href = whatsapp(link.dataset.chat));

const menu = one('#menu');
function navigation(open) {
  document.body.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
  one('main').inert = one('footer').inert = open;
}
menu.onclick = () => navigation(!document.body.classList.contains('open'));
all('header a').forEach(link=>link.onclick=()=>navigation(false));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && document.body.classList.contains('open')) {navigation(false);menu.focus()}
});
matchMedia('(min-width: 941px)').addEventListener('change',()=>navigation(false));

function carousel(container, slides, update){
  let current=0, start;
  const move=delta=>{
    current=(current+delta+slides.length)%slides.length;
    slides.forEach((item,i)=>update(item,i===current,current));
  };
  container.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>move(i?1:-1));
  container.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  container.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0], dx=end.clientX-start.clientX;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5)move(dx<0?1:-1);
    start=null;
  },{passive:true});
}
carousel(one('.hero'), all('.photos img'), (img,active,n)=>{
  img.classList.toggle('active',active);
  if(active){one('.count').textContent='0'+(n+1);one('.controls i').style.setProperty('--pos',n)}
});
carousel(one('.voices'),all('blockquote'),(quote,active)=>quote.hidden=!active);

const schedule=[
  ['Kids','13','Segunda e quarta','17h às 18h'],
  ['Feminino 1','13','Segunda e quarta','19h às 20h30'],
  ['Masculino 1','13','Segunda e quarta','20h30 às 22h'],
  ['Feminino 2','24','Terça e quinta','19h às 20h30'],
  ['Masculino 2','24','Terça e quinta','20h30 às 22h'],
  ['Iniciantes','5','Sexta','19h às 20h30'],
  ['Misto 1','6','Sábado','8h30 às 10h'],
  ['Misto 2','6','Sábado','10h às 11h30']
];
let category='';
const day=one('#day');
function render(){
  const list=one('#times');
  list.replaceChildren();
  all('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===category));
  for(const [name,days,week,time] of schedule){
    if(!name.startsWith(category)||!days.includes(day.value))continue;
    const link=document.createElement('a');
    link.className='row';
    link.href=whatsapp('Olá, CP Vôlei! Quero agendar uma aula experimental na turma '+name+' ('+week.toLowerCase()+', das '+time+'). Há vagas?');
    link.innerHTML='<b>'+name+(name==='Kids'?'<small>8 a 13 anos</small>':'')+'</b><span>'+week+'</span><span>'+time+'</span><svg aria-hidden="true"><use href="#wa"/></svg>';
    link.setAttribute('aria-label',[name,week,time].join(', ')+'. Consultar vagas pelo WhatsApp');
    list.append(link);
  }
  one('.empty').hidden=!!list.children.length;
}
all('[data-cat]').forEach(b=>b.onclick=()=>{
  category=b.dataset.cat===category?'':b.dataset.cat;
  if(!b.dataset.cat)day.value='';
  render();
});
one('.empty button').onclick=()=>{one('[data-cat=""]').click();day.focus()};
day.onchange=render;
render();

const prices=[[159,179],[139,159],[179,199],[239,259],[309,329]];
const frequency=all('.frequencies button');
function compare(index){
  frequency.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  all('.offers article').forEach((card,i)=>{
    const cost='R$ '+prices[index][i]+',90';
    card.querySelector('strong').textContent=cost;
    card.querySelector('a').href=whatsapp('Olá! Tenho interesse no plano '+card.querySelector('h3').textContent+', '+frequency[index].textContent+' por semana, por '+cost+' ao mês. Como faço a matrícula?');
  });
}
frequency.forEach((b,i)=>b.onclick=()=>compare(i));
compare(2);
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(isIntersecting){target.classList.add('show');observer.unobserve(target)}
 }),{rootMargin:'0px 0px 4% 0px'});
 all('h2, figure, .tiles, .offers, .addresses').forEach(el=>observer.observe(el));
}
