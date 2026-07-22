/* =========================================================================
   EDITKARO.IN — shared portfolio data
   Replace `art` classes with real thumbnails/video URLs once client
   footage is supplied. Everything downstream (filtering, search, sort,
   favorites, lightbox) keeps working unchanged as long as each project
   keeps an `id`, `cat`, `title`, `dur`, `createdAt`.
   ========================================================================= */

window.EK = window.EK || {};

window.EK.CATEGORIES = [
  { id: 'all',      label: 'ALL CLIPS',      dur: '—' },
  { id: 'short',    label: 'Short-Form',     dur: '00:15' },
  { id: 'long',     label: 'Long-Form',      dur: '12:40' },
  { id: 'gaming',   label: 'Gaming',         dur: '02:10' },
  { id: 'football', label: 'Football Edits', dur: '00:45' },
  { id: 'ecom',     label: 'eCommerce Ads',  dur: '00:30' },
  { id: 'doc',      label: 'Documentary',    dur: '08:20' },
  { id: 'color',    label: 'Color Grading',  dur: '01:05' },
  { id: 'anime',    label: 'Anime',          dur: '00:52' },
  { id: 'ads',      label: 'Ads',            dur: '00:20' },
];

window.EK.PROJECTS = [
  { id:1,  title:'Late Night Study Hook',   cat:'short',    art:'art-short',    aspect:'9x16', dur:'00:14', createdAt:'2026-07-02', desc:'A vertical study-with-me edit built around a three-second hook and caption-timed beat drops for max retention.' },
  { id:2,  title:'Thrift Flip POV',         cat:'short',    art:'art-short',    aspect:'9x16', dur:'00:22', createdAt:'2026-06-18', desc:'Fast-cut POV reel with match cuts and on-screen text pacing tuned for Reels and Shorts algorithms.' },
  { id:3,  title:'Founder Story: Rebuilt',  cat:'long',     art:'art-long',     aspect:'16x9', dur:'11:32', createdAt:'2026-05-27', desc:'A YouTube long-form founder interview restructured into a three-act arc with b-roll and lower thirds.' },
  { id:4,  title:'Studio Tour Walkthrough', cat:'long',     art:'art-long',     aspect:'16x9', dur:'09:47', createdAt:'2026-04-11', desc:'Continuous walkthrough edit stitched from multi-cam footage with clean audio ducking throughout.' },
  { id:5,  title:'Ranked Clutch Montage',   cat:'gaming',   art:'art-gaming',   aspect:'16x9', dur:'02:38', createdAt:'2026-07-08', desc:'Kill-cam montage synced to a custom beat map with whip-pans and hit-stop frames on every clutch.' },
  { id:6,  title:'Speedrun Highlight Reel', cat:'gaming',   art:'art-gaming',   aspect:'16x9', dur:'01:52', createdAt:'2026-03-30', desc:'Split-screen comparison edit showing route optimization across three competing runs.' },
  { id:7,  title:'Derby Day Highlights',    cat:'football', art:'art-football',aspect:'16x9', dur:'00:58', createdAt:'2026-06-29', desc:'Match highlight package with graphic scoreboard overlays and crowd-noise-synced cuts.' },
  { id:8,  title:'Transfer Window Hype',    cat:'football', art:'art-football',aspect:'9x16', dur:'00:31', createdAt:'2026-02-14', desc:'Vertical hype edit built for a transfer announcement, timed to drop on confirmation.' },
  { id:9,  title:'Sneaker Drop Ad',         cat:'ecom',     art:'art-ecom',     aspect:'9x16', dur:'00:28', createdAt:'2026-07-11', desc:'Product-first ad edit with macro texture shots and a price-card end frame for conversion.' },
  { id:10, title:'Skincare Routine Ad',     cat:'ecom',     art:'art-ecom',     aspect:'9x16', dur:'00:33', createdAt:'2026-05-05', desc:'UGC-style routine ad with on-screen ingredient callouts and a testimonial close.' },
  { id:11, title:'River Delta: Episode 2',  cat:'doc',      art:'art-doc',      aspect:'16x9', dur:'07:14', createdAt:'2026-01-22', desc:'Observational documentary cut favoring long takes, natural sound and restrained scoring.' },
  { id:12, title:'Street Vendors of Pune',  cat:'doc',      art:'art-doc',      aspect:'16x9', dur:'06:02', createdAt:'2026-04-30', desc:'Character-driven mini-doc edited around interview beats with archival photo inserts.' },
  { id:13, title:'Teal & Amber Pass',       cat:'color',    art:'art-color',    aspect:'16x9', dur:'01:12', createdAt:'2026-06-02', desc:'Full grading pass with a custom LUT, matched skin tones and scene-referred contrast.' },
  { id:14, title:'Night Exterior Match',    cat:'color',    art:'art-color',    aspect:'16x9', dur:'00:47', createdAt:'2026-03-08', desc:'Mixed-lighting night footage graded into a single consistent look across five source cameras.' },
  { id:15, title:'Shonen Fan Edit',         cat:'anime',    art:'art-anime',    aspect:'9x16', dur:'00:49', createdAt:'2026-07-14', desc:'Beat-synced AMV-style edit with speed ramps, chromatic glitches and impact frames.' },
  { id:16, title:'Studio Recap Trailer',    cat:'anime',    art:'art-anime',    aspect:'16x9', dur:'00:55', createdAt:'2026-02-27', desc:'Season recap trailer edited to build tension toward a single reveal frame.' },
  { id:17, title:'App Launch 15-Sec',       cat:'ads',      art:'art-ads',      aspect:'9x16', dur:'00:15', createdAt:'2026-05-19', desc:'Paid social ad cut down to the CTA in fifteen seconds flat, three hook variants included.' },
  { id:18, title:'Festive Sale Bumper',     cat:'ads',      art:'art-ads',      aspect:'16x9', dur:'00:10', createdAt:'2026-04-03', desc:'Ten-second bumper ad for a seasonal sale, built for pre-roll and story placements.' },
];

window.EK.catLabel = function(id){
  const c = window.EK.CATEGORIES.find(c => c.id === id);
  return c ? c.label : id;
};

window.EK.parseDur = function(str){
  const parts = str.split(':').map(Number);
  return parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0];
};

window.EK.fmtTime = function(sec){
  const m = Math.floor(sec / 60).toString().padStart(2,'0');
  const s = Math.floor(sec % 60).toString().padStart(2,'0');
  return `${m}:${s}`;
};
