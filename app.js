(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const modal = $('#modal');
  const modalContent = $('#modalContent');
  const state = JSON.parse(localStorage.getItem('prisme.demo.state') || 'null') || {
    scene:'home', seeds:[], forestClarity:25, companion:10, pet:{trust:20, fed:0, brushed:0, played:0}, furniture:[]
  };
  const seedCatalog = [
    ['Rose','🌹','#d84c65'],['Hibiscus','🌺','#ec6f72'],['Chèvrefeuille','🌼','#efc96b'],['Lavande','🪻','#8d74cb'],
    ['Jasmin','🌼','#fff4ce'],['Pivoine','🌸','#e89ab1'],['Fraisier','🍓','#d74d41'],['Tomate','🍅','#d75237'],
    ['Citronnier','🍋','#d8c63f'],['Pommier','🍎','#bb433b'],['Basilic','🌿','#4d9954'],['Tournesol','🌻','#edbd40']
  ];
  const furnitureCatalog = [['Fauteuil','🪑'],['Plante','🪴'],['Bibliothèque','📚'],['Lampe','🕯️'],['Piano','🎹'],['Tapis','▰']];
  const save=()=>localStorage.setItem('prisme.demo.state',JSON.stringify(state));
  function toast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2400)}
  function showModal(html){modalContent.innerHTML=html;modal.hidden=false}
  $('#closeModal').onclick=()=>modal.hidden=true;
  modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true});
  function go(scene){
    const valid=['home','garden','forest','house','temple','companion'];
    const target=valid.includes(scene)?scene:'placeholder';
    $$('.scene').forEach(x=>x.classList.remove('active'));
    $('#'+target).classList.add('active');
    app.dataset.scene=scene;
    state.scene=scene;save();
    $$('.side-nav button').forEach(b=>b.classList.toggle('active',b.dataset.go===scene));
    if(target==='placeholder') $('#placeholderTitle').textContent=({river:'Le Fleuve',mountain:'Les Sommets',sky:'Le Ciel'}[scene]||'Territoire');
    if(scene==='garden') renderGarden();
    if(scene==='house') renderRoom();
  }
  $$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
  setInterval(()=>{$('#clock').textContent=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})},1000);
  let audio=false;$('#soundBtn').onclick=()=>{audio=!audio;$('#soundBtn').textContent=audio?'♫':'♪';toast(audio?'Ambiance activée':'Ambiance coupée')};

  function renderGarden(){
    const root=$('#gardenPlots');root.innerHTML='';
    state.seeds.forEach((p,i)=>{
      const growth=Math.min(100,p.growth||10);const el=document.createElement('div');el.className='plant';
      el.style.setProperty('--growth',`${50+growth*1.2}px`);el.style.setProperty('--bloom',growth>65?1:growth/90);
      el.innerHTML=`<span class="stem"></span><span class="flower" style="color:${p.color}">${p.icon}</span><label>${p.name}<br>${growth}%</label>`;
      el.onclick=()=>{state.activePlant=i;showPlant(i)};root.appendChild(el)
    });
  }
  function showPlant(i){const p=state.seeds[i];showModal(`<p class="eyebrow">PLANTE VIVANTE</p><h2>${p.icon} ${p.name}</h2><p>Intention : ${p.intention||'Grandir avec douceur'}</p><p>Croissance : <b>${p.growth}%</b></p><button data-care="water">Arroser</button> <button data-care="gratitude">Lui offrir une pensée positive</button>`);$$('[data-care]',modalContent).forEach(b=>b.onclick=()=>{p.growth=Math.min(100,p.growth+(b.dataset.care==='water'?12:8));save();renderGarden();modal.hidden=true;toast(`${p.name} grandit.`)})}
  $('#plantBtn').onclick=()=>showModal(`<p class="eyebrow">CHOISIR UNE GRAINE</p><h2>Que souhaites-tu cultiver ?</h2><div class="seed-grid">${seedCatalog.map((s,i)=>`<button data-seed="${i}">${s[1]}<br>${s[0]}</button>`).join('')}</div>`);
  modalContent.addEventListener('click',e=>{const b=e.target.closest('[data-seed]');if(!b)return;const s=seedCatalog[+b.dataset.seed];const intention=prompt('Quelle intention souhaites-tu confier à cette graine ?','Prendre soin de moi')||'Prendre soin de moi';state.seeds.push({name:s[0],icon:s[1],color:s[2],growth:12,intention});save();modal.hidden=true;renderGarden();toast(`${s[0]} planté(e).`) });
  $$('[data-ritual]').forEach(b=>b.onclick=()=>{if(!state.seeds.length){toast('Plante d’abord une graine.');return}const add={water:14,breathe:8,gratitude:10,move:7}[b.dataset.ritual];state.seeds.forEach(p=>p.growth=Math.min(100,p.growth+add));if(b.dataset.ritual==='breathe')state.forestClarity=Math.min(100,state.forestClarity+18);save();renderGarden();toast('Le Jardin répond à ton geste conscient.')});

  $('[data-action="forest-breathe"]').onclick=()=>{state.forestClarity=Math.min(100,state.forestClarity+25);save();updateForest();toast('Le brouillard se lève.')};
  $('[data-action="cabin"]').onclick=()=>showModal('<p class="eyebrow">CABANE</p><h2>Le feu est encore tiède.</h2><p>Tu trouves un carnet, quelques graines et une tasse de tisane.</p><button id="takeSeeds">Prendre trois graines</button>');
  modalContent.addEventListener('click',e=>{if(e.target.id==='takeSeeds'){seedCatalog.slice(0,3).forEach(s=>state.seeds.push({name:s[0],icon:s[1],color:s[2],growth:8,intention:'Accueillir ce qui vient'}));save();modal.hidden=true;toast('Trois graines rejoignent ton Jardin.')}});
  function updateForest(){const opacity=Math.max(0,(100-state.forestClarity)/250);$('#forestMist').style.opacity=opacity;$('#forestNote').textContent=state.forestClarity>75?'La forêt est claire. Le renard s’approche.':'La forêt garde encore un peu de brume.'}

  function renderRoom(){const room=$('#room');room.innerHTML='';state.furniture.forEach((f,i)=>{const el=document.createElement('button');el.className='furniture';el.style.left=f.x+'%';el.style.top=f.y+'%';el.innerHTML=`${f.icon} ${f.name}`;let dragging=false;el.onpointerdown=e=>{dragging=true;el.setPointerCapture(e.pointerId)};el.onpointermove=e=>{if(!dragging)return;const r=room.getBoundingClientRect();f.x=Math.max(0,Math.min(85,(e.clientX-r.left)/r.width*100));f.y=Math.max(0,Math.min(85,(e.clientY-r.top)/r.height*100));el.style.left=f.x+'%';el.style.top=f.y+'%'};el.onpointerup=()=>{dragging=false;save()};room.appendChild(el)})}
  $('#decorateBtn').onclick=()=>showModal(`<p class="eyebrow">AMÉNAGEMENT</p><h2>Ajouter un objet</h2><div class="decor-grid">${furnitureCatalog.map((f,i)=>`<button data-furniture="${i}">${f[1]}<br>${f[0]}</button>`).join('')}</div>`);
  modalContent.addEventListener('click',e=>{const b=e.target.closest('[data-furniture]');if(!b)return;const f=furnitureCatalog[+b.dataset.furniture];state.furniture.push({name:f[0],icon:f[1],x:35+Math.random()*30,y:35+Math.random()*25});save();modal.hidden=true;renderRoom();toast(`${f[0]} ajouté(e). Fais-le glisser pour le déplacer.`)});
  $('[data-action="fire"]').onclick=()=>{state.companion=Math.min(100,state.companion+3);save();toast('Le feu apaise la Maison et ton compagnon.')};
  function pet(action){const p=state.pet;if(action==='feed'){p.fed++;p.trust+=7}if(action==='brush'){p.brushed++;p.trust+=5}if(action==='play'){p.played++;p.trust+=6}p.trust=Math.min(100,p.trust);save();updatePet();toast('Ton animal se rapproche avec confiance.')}
  $$('[data-pet]').forEach(b=>b.onclick=()=>pet(b.dataset.pet));$('[data-action="feed"]').onclick=()=>pet('feed');
  function updatePet(){$('#petState').textContent=`Confiance ${state.pet.trust} %`;$('#houseCat').style.transform=`scale(${.85+state.pet.trust/500})`}

  $('#templeDoor').onclick=()=>{$('#templeDoor').textContent='La porte est ouverte';$('#templeNote').textContent='La bibliothèque et l’observatoire t’accueillent.';toast('Tu entres réellement dans le Temple.')};
  $('[data-action="archive"]').onclick=()=>showModal('<p class="eyebrow">ARCHIVES VIVANTES</p><h2>Une trace ancienne s’ouvre.</h2><textarea style="width:100%;min-height:120px;background:#07110d;color:white;border:1px solid #8b7146;border-radius:10px;padding:12px" placeholder="Écris une trace à conserver..."></textarea><button id="saveTrace">Conserver cette trace</button>');
  modalContent.addEventListener('click',e=>{if(e.target.id==='saveTrace'){toast('La trace rejoint les Archives.');modal.hidden=true}});
  $('[data-action="telescope"]').onclick=()=>{state.companion=Math.min(100,state.companion+4);save();toast('Une constellation se dessine dans le Ciel.')};

  function companion(action){const delta={silence:4,breathe:6,share:8,light:10}[action];state.companion=Math.min(100,state.companion+delta);const texts={silence:'Je reste ici. Rien n’a besoin d’être résolu.',breathe:'Respire. La lumière suit ton rythme.',share:'Je garde cette pensée avec douceur.',light:'La lumière circule entre nous.'};$('#companionText').textContent=texts[action];save();updateCompanion()}
  $$('[data-companion]').forEach(b=>b.onclick=()=>companion(b.dataset.companion));
  $('#companionAvatar').onclick=()=>companion('silence');
  function updateCompanion(){$('#companionMeter').style.width=state.companion+'%';$('#companionLevel').textContent=`Lien ${state.companion} %`;$$('.avatar-body').forEach(x=>x.style.opacity=.7+state.companion/333)}

  updateForest();updatePet();updateCompanion();renderRoom();go(state.scene||'home');
})();
