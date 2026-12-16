const $=id=>document.getElementById(id);let catalog={sites:[],cities:[]}, generation=0;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const city=id=>catalog.cities.find(c=>c.city_id===id)?.name||id||'—';
async function api(url,opts){const r=await fetch(url,opts);const b=await r.json();if(!r.ok)throw Error(b.error||'Request failed');return b;}
const artwork='<svg viewBox="0 0 300 145" preserveAspectRatio="none" aria-hidden="true"><circle cx="234" cy="36" r="27" fill="#c5a46d" opacity=".4"/><path d="M0 120L75 55 160 120 235 67 300 120V150H0Z" fill="#d5c394" opacity=".18"/><path d="M0 136Q130 80 300 136M0 145Q130 91 300 145M135 150V87Q150 54 165 87V150M103 150V100H197V150" fill="none" stroke="#d5c394" stroke-width="1.4" opacity=".6"/></svg>';
function render(){const root=$('cards');root.replaceChildren();const q=$('search').value.toLowerCase().trim();const result=smartSearch(catalog,q);const list=result.sites.filter(s=>(!$('category').value||s.category===$('category').value)&&(!$('city').value||s.city_id===$('city').value));if(!list.length)root.append(el('p',result.reason || 'No matching destinations.','muted'));for(const s of list){const b=el('button',undefined,'site');const a=el('div',undefined,'card-art '+(s.category||'').toLowerCase());
const img=document.createElement('img');
img.src='/images/'+s.site_id+'.jpg';
img.alt=s.name;
img.loading='lazy';
img.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';
img.onerror=()=>{
 a.innerHTML=artwork;
 a.append(el('b',s.site_id.slice(1)));
};
a.append(img);
const c=el('div',undefined,'card-body'),m=el('div',undefined,'meta');m.append(el('span',city(s.city_id)),el('span',s.category));c.append(m,el('h3',s.name),el('p',s.description),el('strong','Discover site ↗'));b.append(a,c);b.onclick=()=>openSite(s.site_id);root.append(b);}}
function section(title,content){const s=el('section',undefined,'detail-section');s.append(el('h3',title),content);return s;}
function panel(title,items,format,linked=false){const p=el('div',undefined,'panel');p.append(el('h4',title));if(!items?.length)p.append(el('p','No results'));for(const x of items||[]){if(linked){const b=el('button',format(x),'related');b.onclick=()=>openSite(x.id);p.append(b)}else p.append(el('p',format(x)))}return p;}
async function openSite(id,clear=false){const token=++generation;const dialog=$('details'),body=$('detailBody');if(!dialog.open)dialog.showModal();body.replaceChildren(el('p','Loading destination…'));try{if(clear)await api('/api/site-page/'+id+'/cache',{method:'POST'});const r=await api('/api/site-page/'+id);if(token!==generation)return;const d=r.data,s=d.details;body.replaceChildren(el('h2',s.name,'detail-title'),el('p',city(s.city_id)+' / '+s.category,'muted'),el('p',s.description));
const destinationPhoto = document.createElement('img');
destinationPhoto.src = '/images/'+id+'.jpg';
destinationPhoto.alt = s.name;
destinationPhoto.style.cssText =
  'width:100%;height:290px;object-fit:cover;border-radius:12px;margin-bottom:24px;';
destinationPhoto.onerror = () => destinationPhoto.remove();
body.prepend(destinationPhoto);

const tags = document.createElement('div');
tags.style.cssText =
  'display:flex;gap:8px;flex-wrap:wrap;margin:15px 0;';

for (const tag of (s.tags || [])) {
  const badge = el('span',tag,'pill');
  tags.append(badge);
}

body.append(tags);


const heritageContent = {"S001":{"about":"The Old City of Hebron is a remarkable historic urban centre shaped by centuries of trade, pilgrimage and craftsmanship. Its stone buildings preserve architectural traditions from the Mamluk and Ottoman periods.","special":"UNESCO World Heritage Site since 2017.","highlights":["Al-Ibrahimi Mosque","Historic stone alleys","Traditional markets","Mamluk architecture"],"source":"https://whc.unesco.org/en/list/1565/"},"S002":{"about":"The Church of the Nativity in Bethlehem stands on the site traditionally associated with the birth of Jesus Christ. Its architecture reflects centuries of Christian history and pilgrimage.","special":"UNESCO World Heritage Site since 2012.","highlights":["Grotto of the Nativity","Historic mosaics","Pilgrimage Route","Star Street"],"source":"https://whc.unesco.org/en/list/1433/"},"S003":{"about":"The Old City of Jerusalem preserves extraordinary religious and architectural heritage. Its historic monuments hold profound significance for Islam, Christianity and Judaism.","special":"UNESCO World Heritage Site since 1981.","highlights":["Al-Aqsa Mosque compound","Dome of the Rock","Church of the Holy Sepulchre","Historic city walls"],"source":"https://whc.unesco.org/en/list/148/"},"S004":{"about":"Sebastia is a multilayered archaeological site northwest of Nablus. Its remains reveal Iron Age, Hellenistic, Roman, Byzantine and medieval history.","special":"An important archaeological record of successive civilisations.","highlights":["Roman remains","Ancient Samaria","Historic village","Archaeological landscape"],"source":"https://whc.unesco.org/en/decisions/9154/"},"S005":{"about":"Located between Mount Gerizim and Mount Ebal, Nablus preserves a rich urban heritage rooted in the ancient city of Neapolis. Its Old City is distinguished by stone architecture and narrow historic streets.","special":"A living cultural landscape with nearly two millennia of urban history.","highlights":["Traditional markets","Historic neighbourhoods","Stone architecture","Mount Gerizim and Mount Ebal"],"source":"https://whc.unesco.org/en/tentativelists/6956/"},"S006":{"about":"Herodium, also known as Jabal al-Fureidis, is an archaeological complex southeast of Bethlehem. Built by Herod the Great, it includes a fortified hilltop palace and remains of a royal complex.","special":"A distinctive example of ancient palace-fortress architecture.","highlights":["Hilltop fortress","Royal palace remains","Archaeological structures","Desert landscape"],"source":"https://whc.unesco.org/en/tentativelists/6951/"}};
const story = heritageContent[id];

if(story){
 const overview = el('div',undefined,'heritage-overview');
 overview.append(el('h3','About the destination'));
 overview.append(el('p',story.about));

 const feature = el('div',undefined,'heritage-feature');
 feature.append(el('strong','✦ What makes it special'));
 feature.append(el('p',story.special));
 overview.append(feature);

 overview.append(el('h3','Highlights'));

 const highlights = el('div',undefined,'heritage-highlights');

 for(const item of story.highlights){
  highlights.append(el('div','✓ '+item));
 }

 overview.append(highlights);

 const source = document.createElement('a');
 source.href = story.source;
 source.target = '_blank';
 source.rel = 'noopener noreferrer';
 source.className = 'heritage-source';
 source.textContent = 'Discover more · UNESCO ↗';
 overview.append(source);

 body.append(overview);
}

const trace=el('div',undefined,'trace'),t=el('div');t.append(el('strong',r.source,r.source==='CACHE HIT'?'hit':'miss'),el('small',r.elapsedMs===null?'Shared seed data only — no live database query':`Server operation: ${r.elapsedMs} ms · ${r.source==='CACHE HIT'?'Redis cached page':'Source databases queried'}`));trace.append(t);if(catalog.mode==='LIVE'){const b=el('div'),repeat=el('button','Repeat request'),reset=el('button','Clear cache & request');repeat.onclick=()=>openSite(id);reset.onclick=()=>openSite(id,true);b.append(repeat,reset);trace.append(b)}body.append(trace);
if(d.analytics){const g=el('div',undefined,'stats');for(const [label,value] of [['Visits · Dec 2026',d.analytics.visits],['Average rating / 5',d.analytics.rating],['Avg lead time · days',d.analytics.lead]]){const p=el('div',undefined,'panel');p.append(el('b',value??'—'),el('p',label));g.append(p)}body.append(section('Tourism insights · Cassandra',g));if(d.analytics.available===false)body.append(el('p','Some analytics unavailable.','muted'));}else body.append(el('p','Live Cassandra analytics unavailable in preview.','muted'));


if(d.graph){
  const g = el('div',undefined,'tourism-recommendations');

  function photoGroup(title,items){
    if(!Array.isArray(items) || !items.length) return;

    const group = el('div',undefined,'recommendation-group');
    group.append(el('h4',title));

    const grid = el('div',undefined,'recommendation-grid');

    for(const item of items){
      const card = el('button',undefined,'recommendation-card');

      const img = document.createElement('img');
      img.src = '/images/'+item.id+'.jpg';
      img.alt = item.name;
      img.loading = 'lazy';
      img.onerror = () => img.remove();

      const info = el('div',undefined,'recommendation-info');
      info.append(el('h4',item.name));

      if(item.km != null){
        info.append(el('p',(item.km.low ?? item.km)+' km away'));
      }

      info.append(el('strong','Explore destination ↗'));
      card.append(img,info);
      card.onclick = () => openSite(item.id);
      grid.append(card);
    }

    group.append(grid);
    g.append(group);
  }

  photoGroup('Nearby destinations',d.graph.nearby);
  photoGroup('More places in this city',d.graph.sameCity);
  photoGroup('Other places visitors explored',d.graph.alsoVisited);

  if(d.graph.guides?.length){
    const guides = el('div',undefined,'recommendation-group');
    guides.append(el('h4','Local tourist guides'));

    for(const guide of d.graph.guides){
      const card = el('div',undefined,'tour-guide-card');
      card.append(
        el('strong',guide.name),
        el('p','Languages: '+(guide.langs || []).join(', '))
      );
      guides.append(card);
    }

    g.append(guides);
  }

  if(g.childElementCount){
    body.append(section('Continue your journey',g));
  }

}else{
  body.append(el('p','Recommendations unavailable.','muted'));
}


const reviews=el('div',undefined,'detail-grid');for(const v of d.reviews||[]){const p=el('div',undefined,'panel');p.append(el('h4',v.rating+' / 5'),el('p',v.comment||'No comment'));reviews.append(p)}if(!reviews.children.length)reviews.append(el('p','No reviews.','muted'));body.append(section('Visitor reviews · '+(catalog.mode==='LIVE'?'MongoDB':'Shared seed data'),reviews));}catch(e){if(token===generation)body.replaceChildren(el('p',e.message))}}
$('close').onclick=()=>{$('details').close();generation++};$('details').addEventListener('close',()=>generation++);for(const id of ['search','city','category'])$(id).addEventListener(id==='search'?'input':'change',render);
(async()=>{try{catalog=await api('/api/catalog');$('mode').textContent=catalog.mode==='LIVE'?'● LIVE DATABASES':'PREVIEW · SEED DATA';$('siteCount').textContent=String(catalog.sites.length).padStart(2,'0');$('cityCount').textContent=String(catalog.cities.length).padStart(2,'0');for(const c of [...new Set(catalog.sites.map(s=>s.category))])$('category').add(new Option(c,c));for(const c of catalog.cities)$('city').add(new Option(c.name,c.city_id));render();}catch(e){$('mode').textContent='OFFLINE';$('error').textContent=e.message;}})();

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('heritageMap');

  if (!container) return;
  if (typeof L === 'undefined') {
    container.textContent = 'Map unavailable. Check internet connection.';
    return;
  }

  const map = L.map('heritageMap').setView([31.95, 35.20], 9);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const locations = [
    ['S001', 'Old City of Hebron', 31.5253, 35.1083],
    ['S002', 'Church of Nativity', 31.7043, 35.2076],
    ['S003', 'Old City of Jerusalem', 31.7780, 35.2340],
    ['S004', 'Sebastia', 32.2763, 35.1889],
    ['S005', 'Old City of Nablus', 32.2189, 35.2614],
    ['S006', 'Herodium', 31.6658, 35.2414]
  ];

  const markers = [];

  locations.forEach(([id, name, lat, lng]) => {
    const marker = L.circleMarker([lat, lng], {
      radius: 10,
      color: '#203c32',
      fillColor: '#c5a46d',
      fillOpacity: 1,
      weight: 3
    }).addTo(map);

    const popup = document.createElement('div');
    popup.innerHTML = `
      <img src="/images/${id}.jpg"
           style="width:210px;height:120px;object-fit:cover;border-radius:6px">
      <h3 style="margin:12px 0">${name}</h3>
      <button class="primary">Explore Destination</button>
    `;

    popup.querySelector('button').onclick = () => {
      map.closePopup();
      openSite(id);
    };

    marker.bindPopup(popup);
    marker.bindTooltip(name);
    markers.push(marker);
  });


  const toolbar = document.createElement('div');
  toolbar.style.cssText = 'margin:16px 0;display:flex;gap:15px;align-items:center;flex-wrap:wrap';

  const toggle = document.createElement('button');
  toggle.id = 'visitHeatToggle';
  toggle.className = 'primary';
  toggle.textContent = 'Show Visit Heatmap';

  const status = document.createElement('span');
  status.className = 'muted';

  toolbar.append(toggle, status);
  container.before(toolbar);

  let heat = null;

  toggle.onclick = async () => {
    if (heat) {
      map.removeLayer(heat);
      heat = null;
      toggle.textContent = 'Show Visit Heatmap';
      status.textContent = '';
      return;
    }

    toggle.disabled = true;
    status.textContent = 'Loading Cassandra analytics...';

    try {
      if (typeof L.heatLayer !== 'function') {
        throw new Error('Heatmap library unavailable');
      }

      const results = await Promise.all(
        locations.map(async ([id,name,lat,lng]) => {
          try {
            const r = await api('/api/site-page/'+id);
            const data = r.data.analytics;
            if (!data || data.available === false ||
                data.visits == null) return null;

            const count = Number(data.visits);
            if (!Number.isFinite(count) || count < 0) return null;

            return [lat,lng,count];
          } catch {
            return null;
          }
        })
      );

      const valid = results.filter(Boolean);
      if (!valid.length) throw new Error('Analytics unavailable');

      const points = valid.filter(p => p[2] > 0);
      if (!points.length) throw new Error('No recorded visits');

      heat = L.heatLayer(points, {
        radius: 42,
        blur: 28,
        maxZoom: 9,
        max: Math.max(...points.map(p => p[2])),
        minOpacity: 0.15,
        gradient: {
          0.25: '#36a269',
          0.55: '#eab308',
          1: '#dc2626'
        }
      }).addTo(map);

      toggle.textContent = 'Show Heritage Map';
      status.textContent = 'Dec 2026 | Cassandra | ' +
        valid.length + '/6 sites | Low to high: Green to Red';

    } catch(e) {
      status.textContent = e.message;
    } finally {
      toggle.disabled = false;
    }
  };

  map.fitBounds(L.featureGroup(markers).getBounds(), {
    padding: [45, 45]
  });
});


document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('guideQuestion');
  const send = document.getElementById('guideSend');
  const messages = document.getElementById('guideMessages');

  if (!input || !send || !messages) return;

  const aliases = {
    S001: ['الخليل','hebron'],
    S002: ['بيت لحم','كنيسة المهد','bethlehem','nativity'],
    S003: ['القدس','jerusalem'],
    S004: ['سبسطية','sebastia'],
    S005: ['نابلس','nablus'],
    S006: ['هيروديون','herodium']
  };

  function message(text, user=false) {
    const div = document.createElement('div');
    div.className = 'guide-message';
    div.dir = 'auto';
    div.textContent = text;
    div.style.whiteSpace = 'pre-wrap';

    if (user) {
      div.style.background = '#203c32';
      div.style.color = '#fff';
      div.style.marginLeft = 'auto';
    }

    messages.append(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  async function ask() {
    const q = input.value.trim();
    if (!q || send.disabled) return;

    message(q,true);
    input.value = '';
    send.disabled = true;

    const ar = /[\u0600-\u06FF]/.test(q);
    const text = q.toLowerCase();
    const least = /least|fewest|lowest|أقل|اقل/.test(text);

    const reply = message(ar ? 'جاري البحث...' : 'Searching...');

    try {
      const data = await api('/api/catalog');

      

const unvisitedPattern = /unvisited|not\s+visited|haven['’]?t\s+visited|have\s+not\s+visited|never\s+visited|ما\s+زرتها|ما\s+زرتهم|لم\s+[أا]زرها|لم\s+يزرها|غير\s+المزارة|غير\s+مزارة|مش\s+زايرها/iu;

if(unvisitedPattern.test(text)){

 const visitor =
  document.getElementById('journeyVisitor')?.value || 'DEMO1';

 if(/most|least|nearby|اكثر|أكثر|اقل|أقل|قريب/.test(text)){
  reply.textContent = ar
   ? 'اطلب المواقع غير المزارة حسب التصنيف أو المدينة أولا.'
   : 'Please search unvisited sites by category or city first.';
  return;
 }

 const journey = await api('/api/journey/'+visitor);

 const remaining = text
  .replace(unvisitedPattern,'')
  .replace(/أعطيني|اعطيني|ورجيني|بدي|وين|شو|اللي|لسه|أنا|انا|كل المواقع|جميع المواقع|المواقع|مواقع|أماكن|اماكن/g,' ')
  .replace(/\b(show|me|find|give|all|the|sites|places|destinations|i|that|which|yet|please)\b/gi,' ')
  .replace(/[؟?!.,]/g,' ')
  .trim();

 const filtered = remaining
  ? smartSearch(data,remaining)
  : {sites:data.sites};

 const sites = filtered.sites.filter(s =>
  journey.unvisited.includes(s.site_id)
 );

 reply.textContent = ar
  ? 'المواقع غير المزارة — '+visitor+'\n'
  : 'Unvisited destinations — '+visitor+'\n';

 if(!sites.length){
  reply.append(document.createTextNode(
   filtered.reason || (ar
    ? 'لا توجد مواقع مطابقة لجميع الشروط.'
    : 'No destinations match all conditions.')
  ));
 }

 for(const s of sites){
  const card = document.createElement('button');
  card.className = 'recommendation-card';
  card.style.cssText =
   'display:block;width:100%;max-width:320px;margin:12px 0';

  const img = document.createElement('img');
  img.src = '/images/'+s.site_id+'.jpg';
  img.alt = s.name;

  const info = el('div',undefined,'recommendation-info');
  info.append(
   el('h4',s.name),
   el('p',s.category),
   el('strong','Explore destination ↗')
  );

  card.append(img,info);
  card.onclick = ()=>openSite(s.site_id);
  reply.append(card);
 }

 reply.append(el('p',
  'MongoDB + Redis SDIFF','muted'));

 return;
}

const graphIntent =
        /مرشد|guides?/.test(text) ? 'guides' :
        /نفس المدينه|نفس المدينة|same city/.test(text) ? 'sameCity' :
        /قريب|قرب|nearby|near|closest/.test(text) ? 'nearby' :
        /مرتبط|توصي|مشابه|related|recommend|similar|also visited/.test(text) ? 'alsoVisited' :
        null;

      if (graphIntent) {
        const selected = smartSearch(data,q).sites;

        if (!selected.length ||
            selected.length === data.sites.length) {
          reply.textContent = ar
            ? 'حدد اسم الموقع أو المدينة أولا.'
            : 'Please specify a destination or city.';
          return;
        }

        reply.textContent = ar
          ? 'النتائج حسب العلاقات في Neo4j:\n'
          : 'Results from Neo4j relationships:\n';

        for (const site of selected) {
          const r = await api('/api/site-page/'+site.site_id);
          const results = r.data.graph?.[graphIntent];

          const heading = document.createElement('strong');
          heading.style.display = 'block';
          heading.style.marginTop = '14px';
          heading.textContent = site.name;
          reply.append(heading);

          if (!Array.isArray(results)) {
            reply.append(document.createTextNode(
              ar ? ' البيانات غير متاحة.' : ' Data unavailable.'
            ));
            continue;
          }

          if (!results.length) {
            reply.append(document.createTextNode(
              ar ? ' لا توجد علاقات مطابقة.' : ' No matching relationships.'
            ));
            continue;
          }

          for (const item of results) {
            const label = item.name
              + (item.km != null ? ' — '+item.km+' km' : '')
              + (item.langs ? ' — '+item.langs.join(', ') : '');

            const b = document.createElement(
              graphIntent === 'guides' ? 'p' : 'button'
            );

            b.className = 'related';
            b.textContent = label;

            if (graphIntent !== 'guides') {
              b.onclick = () => openSite(item.id);
            }

            reply.append(b);
          }
        }
        return;
      }


      if (/اكثر|أكثر|أقل|اقل|least|fewest|lowest|popular|most|top/.test(text)
          && /زيار|visit|popular/.test(text)) {

        const results = await Promise.allSettled(
          data.sites.map(async s => {
            const r = await api('/api/site-page/'+s.site_id);
            const n = r.data.analytics?.visits;
            if (n == null || r.data.analytics.available === false ||
                !Number.isFinite(Number(n))) throw Error('Unavailable');
            return {name:s.name,id:s.site_id,visits:Number(n)};
          })
        );

        const ranking = results
          .filter(r => r.status === 'fulfilled')
          .map(r => r.value)
          .sort((a,b) => least ? a.visits-b.visits : b.visits-a.visits);

        if (!ranking.length) throw Error('Analytics unavailable');

        reply.textContent = (ar
          ? least ? 'المواقع الأقل زيارة - ديسمبر 2026:\n' : 'ترتيب المواقع حسب زيارات ديسمبر 2026:\n'
          : least ? 'Least visited sites - December 2026:\n' : 'December 2026 visit ranking:\n')
          + ranking.map((s,i) =>
            `${i+1}. ${s.name}: ${s.visits}`
          ).join('\n')
          
+ '\n\nCassandra / Project dataset'
+ (ar
  ? '\nالإحصائيات متوفرة لـ '
  : '\nAnalytics available for ')
+ ranking.length + '/' + data.sites.length
+ (ar
  ? ' مواقع.\nالمواقع التي لا تتوفر لها بيانات زيارات: '
  : ' sites.\nSites with missing visit counts: ')
+ (data.sites.filter(s =>
    !ranking.some(r => r.id === s.site_id)
  ).map(s => s.name).join(', ') || '—');


      } else {
        
  const result = smartSearch(data,q);
  const sites = result.sites;
  if (!sites.length) {
    reply.textContent = result.reason || (ar
      ? 'لا توجد مواقع مطابقة لطلبك.'
      : 'No matching destinations.');
    return;
  }


        reply.textContent = ar
          ? 'يمكنك استكشاف المواقع التراثية التالية:'
          : 'Explore these heritage destinations:';

        for (const s of sites) {
          const b = document.createElement('button');
          b.className = 'related';
          b.textContent = s.name + ' ↗';
          b.onclick = () => openSite(s.site_id);
          reply.append(b);
        }
      }

    } catch(e) {
      reply.textContent = ar
        ? 'تعذر استرجاع البيانات حالياً.'
        : 'Unable to retrieve data.';
    } finally {
      send.disabled = false;
      messages.scrollTop = messages.scrollHeight;
    }
  }

  send.onclick = ask;
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') ask();
  });
});



function smartSearch(data, question) {
  const normalize = s => String(s || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F]/g,'')
    .replace(/[أإآ]/g,'ا')
    .replace(/ة/g,'ه')
    .replace(/ى/g,'ي')
    .replace(/[^\p{L}\p{N}\s]/gu,' ')
    .replace(/\s+/g,' ')
    .trim();

  const q = normalize(question);
  const ar = /[\u0600-\u06FF]/.test(q);

  const empty = (arabic,english) => ({
    sites: [],
    reason: ar ? arabic : english
  });

  if (!q) return {sites:data.sites};

  if (/(?:^|\s)(cultural|culture|ثقافي\p{L}*|الثقافي\p{L}*|ثقافه)(?=\s|$)/u.test(q)) {
    return empty(
      'التصنيف الثقافي غير محدد في بيانات المشروع.',
      'Cultural classification is not defined in our dataset.'
    );
  }

  if (/(?:^|\s)(or|او)(?=\s|$)/u.test(q)) {
    return empty(
      'البحث باستخدام أو غير مدعوم حاليا.',
      'OR queries are not currently supported.'
    );
  }

  const rules = [
    ['category','Historical','historical|historic|history|(?:ال)?تاريخي(?:ه)?'],
    ['category','Religious','religious|religion|(?:ال)?ديني(?:ه)?'],
    ['category','Archaeological','archaeological|archaeology|ancient|(?:ال)?اثري(?:ه)?'],
    ['city_id','C001','hebron|الخليل'],
    ['city_id','C002','bethlehem|بيت لحم'],
    ['city_id','C003','jerusalem|القدس'],
    ['city_id','C004','nablus|نابلس'],
    ['site_id','S002','nativity|كنيسه المهد'],
    ['site_id','S004','sebastia|سبسطيه'],
    ['site_id','S006','herodium|هيروديون']
  ];

  const conditions = [];

  for (const [field,value,pattern] of rules) {
    const re = new RegExp(
      '(?:^|\\s)(?:'+pattern+')(?=\\s|$)','gu'
    );

    for (const match of q.matchAll(re)) {
      const before = q.slice(0,match.index).trim();

      const negative =
        /(?:^|\s)(not|non|no|except|excluding|exclude|without|outside|غير|مش|ليست|ليس|عدا|الا|باستثناء|بدون|خارج)(?:\s+(?:the|of|in|a|sites|في|من|مواقع|المواقع))*$/u.test(before);

      conditions.push({field,value,negative});
    }
  }

  if (conditions.length) {
    return {
      sites: data.sites.filter(s =>
        conditions.every(c =>
          c.negative
            ? s[c.field] !== c.value
            : s[c.field] === c.value
        )
      )
    };
  }

  if (/^(all|all sites|all destinations|كل المواقع|جميع المواقع)$/.test(q)) {
    return {sites:data.sites};
  }

  return {
    sites: data.sites.filter(s =>
      normalize([
        s.name,s.description,s.category,
        ...(s.tags || [])
      ].join(' ')).includes(q)
    )
  };
}


document.addEventListener('DOMContentLoaded', async () => {
 const visitor = document.getElementById('journeyVisitor');
 if(!visitor) return;

 const summary = document.getElementById('journeySummary');
 const list = document.getElementById('journeySites');
 const popular = document.getElementById('journeyPopular');
 const status = document.getElementById('journeyStatus');

 let sites = [];
 let busy = false;

 async function refresh(siteId){
  if(busy) return;
  busy = true;
  visitor.disabled = true;
  list.querySelectorAll('button').forEach(b=>b.disabled=true);
  status.textContent = 'Loading Redis data...';

  try {
   const url = '/api/journey/'+visitor.value;
   const d = siteId
    ? await api(url+'/'+siteId,{method:'POST'})
    : await api(url);

   const percent = d.total
    ? Math.round(d.visited.length/d.total*100) : 0;

   summary.replaceChildren();

   const stats = el('div',undefined,'journey-stats');

   for(const [label,value] of [
    ['Total sites',d.total],
    ['Visited',d.visited.length],
    ['Unvisited',d.unvisited.length]
   ]){
    const box = el('div');
    box.append(el('b',value),el('p',label));
    stats.append(box);
   }

   const progress = el('div',undefined,'journey-progress');
   const fill = el('div');
   fill.style.width = percent+'%';
   progress.append(fill);

   summary.append(stats,progress,
    el('p',percent+'% of available destinations explored','muted'));

   list.replaceChildren();

   for(const s of sites){
    const done = d.visited.includes(s.site_id);
    const card = el('div',undefined,'journey-site');

    const img = document.createElement('img');
    img.src = '/images/'+s.site_id+'.jpg';
    img.alt = s.name;

    const info = el('div');
    info.append(
     el('strong',s.name),
     el('p',done?'Visited':'Yet to explore','muted')
    );

    const b = el('button',
     done?'✓ Visited':'Mark visited',
     'primary');

    b.disabled = done;
    b.onclick = ()=>refresh(s.site_id);

    card.append(img,info,b);
    list.append(card);
   }

   popular.replaceChildren();

   for(const item of d.popular){
    const s = sites.find(x=>x.site_id===item.site_id);
    popular.append(el('p',
     (s?.name || item.site_id)+' — '+item.visits+
     ' demo visitor(s)'));
   }

   if(!d.popular.length){
    popular.append(el('p','No visits recorded yet.','muted'));
   }

   status.textContent = '● Connected to Redis';

  }catch(e){
   list.replaceChildren();
   summary.replaceChildren();
   popular.replaceChildren();
   status.textContent = e.message;
  }finally{
   busy = false;
   visitor.disabled = false;
  }
 }

 visitor.onchange = ()=>refresh();

 try{
  const catalogData = await api('/api/catalog');
  sites = catalogData.sites;
  await refresh();
 }catch(e){
  status.textContent = e.message;
 }
});
