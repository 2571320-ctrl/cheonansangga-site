/* Prepare one research-backed report in a local copy. No network, no deployment. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const data = new URL('js/news-data.js', root);
const fail = msg => { throw new Error(msg); };
const validDate = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)
  && Number.isFinite(Date.parse(x)) && new Date(x).toISOString().slice(0,10) === x;
const now = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const fields = ['title','subtitle','category','point','heading','lead','area','check','date','body','sources','image','imageAlt'];
const record = JSON.parse(readFileSync(process.argv[2] ?? 0,'utf8'));
if (!record || typeof record !== 'object' || Array.isArray(record) || Object.keys(record).some(k=>!['id',...fields].includes(k))) fail('Unknown or invalid record fields');
const {id,...r}=record;
const txt = (v,min,max) => typeof v === 'string' && v.trim().length>=min && v.length<=max && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v);
if (!validDate(r.date) || r.date>now || !new RegExp('^insight-'+r.date+'-[a-z0-9][a-z0-9-]{2,50}$').test(id)) fail('Invalid date or slug');
if (!['상권분석','창업정보','투자전략','부동산뉴스'].includes(r.category)) fail('Invalid category');
for (const [name,min,max] of [['title',10,90],['subtitle',25,170],['point',3,80],['heading',10,100],['lead',60,500],['area',2,80],['check',5,150]]) if(!txt(r[name],min,max))fail('Invalid '+name);
if(!Array.isArray(r.body)||r.body.length<3||r.body.length>8)fail('Need 3–8 sections');
for(const s of r.body) {
 if(!Array.isArray(s)||s.length!==2||!txt(s[0],3,100))fail('Invalid section title');
 const v=s[1];
 if(!(txt(v,60,2000)||(Array.isArray(v)&&v.length>=2&&v.length<=10&&v.every(x=>txt(x,15,300)))))fail('Invalid section body');
}
if(!Array.isArray(r.sources)||r.sources.length<2||r.sources.length>8)fail('Need 2–8 verified public sources');
const seen=new Set();
for(const source of r.sources){
 if(!source||Object.keys(source).sort().join(',')!=='checked,label,url'||!txt(source.label,5,160)||!validDate(source.checked)||source.checked>r.date||!txt(source.url,10,500))fail('Invalid source');
 const u=new URL(source.url);
 if(u.protocol!=='https:'||u.username||u.password||seen.has(u.href))fail('Invalid or duplicate source URL');
 seen.add(u.href);
}
const original=readFileSync(data,'utf8'), context={window:{}};
vm.runInNewContext(original,context,{timeout:100});
const normalize=v=>v.normalize('NFKC').replace(/\s|[^\p{L}\p{N}]/gu,'').toLowerCase();
const existing=context.window.NEWS_REPORTS;
if(Object.hasOwn(existing,id)||existsSync(new URL('report-'+id+'.html',root))||Object.values(existing).some(x=>normalize(x.title)===normalize(r.title)))fail('Duplicate article');
if(!original.startsWith('window.NEWS_REPORTS = {'))fail('Unexpected existing data format');
const image = r.image;
if (image !== 'images/reports/'+id+'.webp' || Object.values(existing).some(x=>x.image===image)) fail('Unique report-specific image required');
if (!txt(r.imageAlt,10,180)) fail('Descriptive image alt required');
const imageFile=new URL(image,root);
if (!existsSync(imageFile)) fail('Missing new report image');
const bytes=readFileSync(imageFile);
if(bytes.length<20 || bytes.length>500000 || bytes.toString('ascii',0,4)!=='RIFF' || bytes.toString('ascii',8,12)!=='WEBP') fail('Expected valid lightweight WebP image');
const article={...r,imageCaption:'AI로 생성한 설명용 이미지입니다. 실제 상권이나 특정 점포의 사진이 아닙니다.',views:0};
const next=original.replace('window.NEWS_REPORTS = {','window.NEWS_REPORTS = {\n  '+JSON.stringify(id)+': '+JSON.stringify(article,null,2)+',');
writeFileSync(data,next);
const result=spawnSync(process.execPath,[new URL('scripts/generate-report-seo.mjs',root).pathname],{stdio:'inherit'});
if(result.status!==0){writeFileSync(data,original);fail('SEO generation failed; discard isolated worktree and retry after review');}
console.log('Prepared locally:',id,'— review changes and verify before deployment.');
