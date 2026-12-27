const $ = selector => document.querySelector(selector);
const {banners, works, home, gallery} = window.portfolio;
let timer, current = 0;
function slide(index) {
  current = index;
  Array.from($('#slides').children).forEach((img,i) => {
    img.classList.toggle('active',i===index);
    img.setAttribute('aria-hidden',i!==index);
    $('#dots').children[i].setAttribute('aria-pressed',i===index);
  });
  clearInterval(timer);
  if (banners.length>1) timer = setInterval(()=>slide((current+1)%banners.length),6000);
}
banners.forEach(({title,image},i)=>{
  const img = new Image();
  img.alt = title;
  img.src = image;
  $('#slides').append(img);
  const dot = document.createElement('button');
  dot.ariaLabel = title;
  dot.onclick = ()=>slide(i);
  $('#dots').append(dot);
});
$('#dots').hidden = banners.length<2;
if (banners.length) slide(0);
let startX;
$('#hero').ontouchstart = e=>startX=e.touches[0].clientX;
$('#hero').ontouchend = e=>{
  const delta = startX-e.changedTouches[0].clientX;
  if(Math.abs(delta)>50) slide((current+Math.sign(delta)+banners.length)%banners.length);
};

const modal = $('#modal');
function detail(work) {
  let index=0;
  const img=modal.querySelector('img');
  function show(step) {
    index=(index+step+work.images.length)%work.images.length;
    img.src=work.images[index];
    img.alt=work.title;
    modal.querySelector('span').textContent=work.title+(work.images.length>1?' · '+(index+1)+' / '+work.images.length:'');
  }
  for(const [id,step] of [['#prev',-1],['#next',1]]) {
    $(id).hidden=work.images.length<2;
    $(id).onclick=()=>show(step);
  }
  modal.onkeydown=e=>{
    if(e.key==='ArrowLeft') show(-1);
    if(e.key==='ArrowRight') show(1);
  };
  img.onclick=()=>window.open(img.src,'_blank','noopener');
  show(0);
  modal.showModal();
}
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};

const categories=['全部','狼人奇幻','悬疑复仇','青春校园','豪门都市','婚恋家庭','古装年代','节日营销'];
for(const category of categories){
  const button=document.createElement('button');
  button.textContent=category;
  button.onclick=()=>{
    history.replaceState(null,'','#genre/'+encodeURIComponent(category));
    render();
  };
  $('#filters').append(button);
}
function render(){
  const route=location.hash.slice(1);
  if(['about','contact'].includes(route)&&$('#gallery').children.length) return;
  const genre=categories.find(c=>route==='genre/'+encodeURIComponent(c));
  const featured=route==='gallery';
  $('#hero').hidden=featured;
  document.querySelector('header').style.position=featured?'relative':'';
  const list=genre?works.filter(w=>genre==='全部'||w.genre===genre):(featured?gallery:home).map(i=>works[i]);
  $('#works h2').textContent=genre?'作品库':featured?'精选作品集':'精选作品';
  for(const button of $('#filters').children) button.setAttribute('aria-pressed',button.textContent===(genre||'全部'));
  $('#gallery').replaceChildren();
  $('#empty').hidden=list.length>0;
  const batchSize=genre||featured?20:list.length;
  let offset=0;
  function batch(){
    for(const work of list.slice(offset,offset+batchSize)){
      const card=document.createElement('button');
      const img=new Image();
      img.alt=work.title;
      img.loading='lazy';
      img.decoding='async';
      img.src=work.thumb;
      card.append(img);
      card.onclick=()=>detail(work);
      $('#gallery').append(card);
    }
    offset+=batchSize;
    const expand=!genre&&!featured;
    $('#more').hidden=offset>=list.length&&!expand;
    $('#more').textContent=expand?'查看更多作品':'加载更多';
    $('#more').onclick=expand?()=>{location.hash='gallery'}:batch;
  }
  batch();
  if(featured) window.scrollTo(0,0);
}
window.onhashchange=render;
render();

