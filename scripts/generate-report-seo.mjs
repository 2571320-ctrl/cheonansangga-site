import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
const dir = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, dir), 'utf8');
const write = (p, s) => writeFileSync(new URL(p, dir), s);
const origin = 'https://xn--o39ao70bljdnqj.com';
const context = { window: {} };
const data = read('js/news-data.js');
vm.runInNewContext(data, context, { timeout: 100 });
const dataVersion = createHash('sha256').update(data).digest('hex').slice(0, 12);
const newsVersion = createHash('sha256').update(read('js/news.js')).digest('hex').slice(0, 12);
const reports = Object.entries(context.window.NEWS_REPORTS);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const route = id => '/report-' + id;
const sources = report => {
  if (!Array.isArray(report.sources) || !report.sources.length) return '';
  return '<h3>참고 자료</h3><ul class="report-list">'+report.sources.map(source => {
    const url = new URL(source.url);
    if (url.protocol !== 'https:' || url.username || url.password) throw Error('Unsafe source URL');
    return '<li><a href="'+esc(url.href)+'" rel="noopener noreferrer" target="_blank">'+esc(source.label)+'</a> · 확인일 '+esc(source.checked)+'</li>';
  }).join('')+'</ul>';
};
const body = report => report.body.map(([title, content]) => '<h3>'+esc(title)+'</h3>'+(Array.isArray(content)?'<ul class="report-list">'+content.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'<p>'+esc(content)+'</p>')).join('\n')+sources(report);
const template = read('news-detail.html');
for (const [id, report] of reports) {
  if (!/^[a-z0-9-]+$/.test(id)) throw Error('Invalid report id');
  const url = origin + route(id);
  const title = report.title + ' | 중앙부동산 상권리포트';
  const description = report.subtitle;
  const image = new URL(report.image, origin+'/').href;
  let page = template.replace(/<meta name="robots"[^>]*>\s*/g, '')
    .replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="'+url+'">')
    .replace(/<title>[^<]*<\/title>/, '<title>'+esc(title)+'</title>')
    .replace(/<meta name="description"[^>]*>/, '<meta name="description" content="'+esc(description)+'">')
    .replace(/<meta property="og:type"[^>]*>/, '<meta property="og:type" content="article">')
    .replace(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="'+esc(title)+'">')
    .replace(/<meta property="og:description"[^>]*>/, '<meta property="og:description" content="'+esc(description)+'">')
    .replace(/<meta property="og:url"[^>]*>/, '<meta property="og:url" content="'+url+'">')
    .replace(/<meta property="og:image"[^>]*>/, '<meta property="og:image" content="'+esc(image)+'">')
    .replace(/<meta property="og:image:(?:width|height|alt)"[^>]*>\s*/g, '')
    .replace(/<meta name="twitter:title"[^>]*>/, '<meta name="twitter:title" content="'+esc(title)+'">')
    .replace(/<meta name="twitter:description"[^>]*>/, '<meta name="twitter:description" content="'+esc(description)+'">')
    .replace(/<meta name="twitter:image"[^>]*>/, '<meta name="twitter:image" content="'+esc(image)+'">')
    .replace(/<script src="js\/news-data\.js[^"]*"><\/script>\s*<script>[\s\S]*?<\/script>/, '')
    .replace('<img data-report-image src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=80" alt="상권 분석 상담">','<img data-report-image src="'+esc(report.image)+'" alt="'+esc(report.imageAlt||report.title)+'" loading="lazy">'+(report.imageCaption?'<p class="image-caption" style="font-size:0.8rem;color:#64748b;margin-top:0.4rem;">'+esc(report.imageCaption)+'</p>':''))
    .replace('<div data-report-body></div>', '<div data-report-body>'+body(report)+'</div>');
  for (const [key,value] of Object.entries({'report-title':report.title,'report-subtitle':report.subtitle,'report-category':report.category,'report-point':report.point,'report-badge':report.category,'report-heading':report.heading,'report-lead':report.lead,'side-category':report.category,'side-area':report.area,'side-check':report.check,'side-date':report.date})) {
    page = page.replace(new RegExp('(data-'+key+'>)[^<]*'), (_,prefix)=>prefix+esc(value));
  }
  const schema = {'@context':'https://schema.org','@type':'Article',headline:report.title,description,image,datePublished:report.date,mainEntityOfPage:url,inLanguage:'ko-KR',publisher:{'@type':'Organization',name:'중앙부동산공인중개사사무소',url:origin+'/'}};
  page = page.replace('</head>', '<script type="application/ld+json">'+json(schema)+'</script>\n</head>');
  write('report-'+id+'.html', page);
}
const cards = reports.map(([id,r])=>'<a class="card news-card" data-category="'+esc(r.category)+'" href="'+route(id)+'"><img class="news-thumb" src="'+esc(r.image)+'" alt="'+esc(r.imageAlt||r.title)+'" loading="lazy"><div class="news-body"><span class="badge">'+esc(r.category)+'</span><h3>'+esc(r.title)+'</h3><p>'+esc(r.subtitle)+'</p><div class="news-meta">'+esc(r.date)+' · 조회 '+esc(r.views||0)+'</div><span class="read-more">상세 리포트 보기</span></div></a>').join('\n');
write('news.html',read('news.html').replace(/js\/news-data\.js(?:\?[^"']*)?/g,'js/news-data.js?v='+dataVersion).replace(/js\/news\.js(?:\?[^"']*)?/g,'js/news.js?v='+newsVersion).replace(/(<div class="news-grid" data-news-grid>)[\s\S]*?(<\/div><p class="empty-news")/,(_, start, end)=>start+cards+end));
const paths = ['/','/properties','/property-submit','/consulting','/investment','/news','/faq','/contact','/cheonan-store-rent','/cheonan-store-sale','/dujeong-dong-store','/buldang-dong-store','/sinbu-dong-store','/cheonan-startup-consulting','/cheonan-market-analysis'];
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(path=>'  <url><loc>'+origin+path+'</loc></url>').concat(reports.map(([id])=>'  <url><loc>'+origin+route(id)+'</loc></url>')).join('\n')+'\n</urlset>\n');
const ordered = [...reports].sort((a,b)=>b[1].date.localeCompare(a[1].date));
write('rss.xml','<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>중앙부동산 상권리포트</title><link>'+origin+'/news</link><description>천안 상권분석과 창업·부동산 정보</description><language>ko-KR</language>\n'+ordered.map(([id,r])=>'<item><title>'+esc(r.title)+'</title><link>'+origin+route(id)+'</link><guid isPermaLink="true">'+origin+route(id)+'</guid><pubDate>'+new Date(r.date+'T00:00:00+09:00').toUTCString()+'</pubDate><category>'+esc(r.category)+'</category><description>'+esc('<p>'+esc(r.lead)+'</p>'+body(r))+'</description></item>').join('\n')+'\n</channel></rss>\n');
console.log('Generated '+reports.length+' report pages, index, RSS and sitemap.');
