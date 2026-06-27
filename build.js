import fs from 'fs';
import path from 'path';

// Helper to recursively copy directories/files
function copyFolderSync(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  fs.readdirSync(from).forEach(element => {
    if (element === '.aistudio') return;
    const srcPath = path.join(from, element);
    const destPath = path.join(to, element);
    const stat = fs.lstatSync(srcPath);
    if (stat.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    } else if (stat.isDirectory()) {
      copyFolderSync(srcPath, destPath);
    }
  });
}

// Strip Obsidian wiki link syntax and normalize paths to web root paths
function normalizeUrl(url) {
  if (!url) return '';
  if (typeof url !== 'string') return url;
  
  let normalized = url.trim()
    .replace(/^\[\[|\]\]$/g, '')
    .replace(/^["']|["']$/g, '');
    
  if (!normalized) return '';
  
  if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
    return normalized;
  }
  
  if (normalized.startsWith('dist/')) {
    normalized = normalized.slice(5);
  }
  
  if (!normalized.startsWith('/')) {
    normalized = '/' + normalized;
  }
  
  return normalized;
}

// Helper function to parse frontmatter and content from markdown
function parseMarkdown(fileContent) {
  const regex = /^---\r?\n([\s\S]*?)\r?\n---/;
  const match = fileContent.match(regex);
  
  if (!match) {
    return { data: {}, content: fileContent };
  }
  
  const yamlText = match[1];
  const content = fileContent.replace(regex, '').trim();
  const data = {};
  
  const lines = yamlText.split('\n');
  let currentKey = null;
  let currentList = null;
  let currentObject = null;
  
  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    
    if (trimmed.startsWith('-')) {
      const listVal = trimmed.slice(1).trim();
      
      if (listVal.includes(':') && !listVal.startsWith('http')) {
        const colonIdx = listVal.indexOf(':');
        const k = listVal.slice(0, colonIdx).trim();
        const v = listVal.slice(colonIdx + 1).trim().replace(/^["']|["']$/g, '');
        
        if (currentList) {
          if (!currentObject || currentObject[k] !== undefined) {
            currentObject = {};
            currentList.push(currentObject);
          }
          currentObject[k] = v;
        }
      } else {
        if (currentList) {
          currentList.push(listVal.replace(/^["']|["']$/g, ''));
        }
      }
      continue;
    }
    
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    
    const key = line.slice(0, colonIdx).trim();
    let value = line.slice(colonIdx + 1).trim();
    
    if (value === '' || value === '>-' || value === '|' || value === '[]') {
      currentKey = key;
      data[key] = [];
      currentList = data[key];
      currentObject = null;
    } else {
      currentKey = key;
      currentList = null;
      currentObject = null;
      value = value.replace(/^["']|["']$/g, '');
      data[key] = value;
    }
  }
  
  return { data, content };
}

// Simple markdown-to-p tag formatter
function formatMarkdownToHtml(markdown) {
  if (!markdown) return '';

  // escape HTML special chars
  const escapeHtml = (str) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // inline formatting: code -> bold -> italic
  const inlineFmt = (text) => {
    if (!text) return '';
    // escape first
    let out = escapeHtml(text);

    // inline code (preserve content escaped)
    out = out.replace(/`([^`]+)`/g, (_m, code) => `<code class="font-mono bg-stone-50 px-1 rounded text-[11px]">${escapeHtml(code)}</code>`);

    // bold **text**
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold">$1</strong>');

    // italic *text* (avoid conflicting with bold)
    out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, (_m, pre, content) => `${pre}<em class="italic">${content}</em>`);

    return out;
  };

  const lines = markdown.replace(/\r/g, '').split('\n');
  const out = [];
  let inParagraph = false;
  let paraLines = [];
  let inUl = false;
  let inOl = false;
  let inBlockquote = false;

  const flushParagraph = () => {
    if (!inParagraph) return;
    const text = paraLines.join(' ').trim();
    if (text) {
      out.push(`<p class="text-xs md:text-sm text-neutral-500 font-light tracking-[0.14em] leading-[2] uppercase mb-6">${inlineFmt(text)}</p>`);
    }
    paraLines = [];
    inParagraph = false;
  };

  const closeLists = () => {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trimEnd();

    if (line.match(/^#{1,3}\s+/)) {
      // heading
      flushParagraph();
      closeLists();
      inBlockquote = false;
      const m = line.match(/^(#{1,3})\s+(.*)$/);
      const level = m[1].length; // 1..3
      const text = inlineFmt(m[2].trim());
      // Map: # -> h2, ## -> h3, ### -> h4
      const tag = level === 1 ? 'h2' : level === 2 ? 'h3' : 'h4';
      out.push(`<${tag} class="font-serif tracking-[0.15em] text-neutral-900 uppercase font-light mb-4">${text}</${tag}>`);
      continue;
    }

    if (line.match(/^>\s?/)) {
      // blockquote; gather contiguous > lines
      flushParagraph();
      closeLists();
      if (!inBlockquote) {
        inBlockquote = true;
        out.push(`<blockquote class="border-l-4 border-[#B59F7E] pl-4 italic text-neutral-700 mb-6">`);
      }
      const content = line.replace(/^>\s?/, '');
      out.push(`<p class="text-xs md:text-sm font-light tracking-[0.12em] leading-[1.8]">${inlineFmt(content)}</p>`);
      // if next line is not a blockquote, close it
      const nxt = (lines[i+1] || '').trim();
      if (!nxt.startsWith('>')) {
        out.push('</blockquote>');
        inBlockquote = false;
      }
      continue;
    }

    // unordered list
    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      flushParagraph();
      if (!inUl) { closeLists(); out.push('<ul class="list-none pl-0 mb-6 space-y-2">'); inUl = true; }
      const item = inlineFmt(ulMatch[1].trim());
      out.push(`<li class="flex items-start"><span class="mr-3 text-[#B59F7E]">⎯</span><span class="text-xs md:text-sm text-neutral-500 font-light tracking-[0.14em] leading-[1.8]">${item}</span></li>`);
      // if next line not a list item, close later handled
      const nxt = (lines[i+1] || '').trim();
      if (!nxt.match(/^[-*]\s+/)) { out.push('</ul>'); inUl = false; }
      continue;
    }

    // ordered list
    const olMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (olMatch) {
      flushParagraph();
      if (!inOl) { closeLists(); out.push('<ol class="list-none pl-0 mb-6 space-y-2">'); inOl = true; }
      const index = olMatch[1];
      const item = inlineFmt(olMatch[2].trim());
      out.push(`<li class="flex items-start"><span class="mr-3 font-mono text-sm text-neutral-700">${index}.</span><span class="text-xs md:text-sm text-neutral-500 font-light tracking-[0.14em] leading-[1.8]">${item}</span></li>`);
      const nxt = (lines[i+1] || '').trim();
      if (!nxt.match(/^\d+\.\s+/)) { out.push('</ol>'); inOl = false; }
      continue;
    }

    // empty line -> paragraph break
    if (line.trim() === '') {
      flushParagraph();
      closeLists();
      continue;
    }

    // otherwise part of paragraph
    inParagraph = true;
    paraLines.push(line.trim());
  }

  // flush remaining
  flushParagraph();
  if (inUl) out.push('</ul>');
  if (inOl) out.push('</ol>');
  if (inBlockquote) out.push('</blockquote>');

  return out.join('\n');
}

// Function to calculate exact word/character count (excluding Front Matter)
function getWordCount(text) {
  const cleanText = text.replace(/<!--[\s\S]*?-->/g, '').trim();
  const hasChinese = /[\u4e00-\u9fa5]/.test(cleanText);
  if (hasChinese) {
    // Count actual non-whitespace Chinese characters
    return cleanText.replace(/\s+/g, '').length;
  } else {
    // Count English words
    return cleanText.split(/\s+/).filter(Boolean).length;
  }
}

// Self-bootstrapping default Chinese markdown translations
const DEFAULT_ZH_TRANSLATIONS = {
  "360-west.md": `---
id: 360-west
title: 360 WEST
subtitle: 質感胡桃木與訂製大理石交織的奢華頂層豪宅
heroImage: https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1920&q=80
sizeCategory: Large
location: 比利時安特衛普
sector: 私人住宅
size: 420 平方米
year: 2023
materials: 拋光灰泥、波浪胡桃木、卡拉卡塔紫大理石、黃銅
quote: 將天花板渲染為鏡面拋光面，得使比利時無垠天際與起居空間無縫融合。
gallery:
  - https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80
highlights:
  - title: 雕刻大理石壁爐
    desc: 由整塊卡拉卡塔紫大理石手工雕琢而成的雙面懸浮壁爐，將畫廊大廳與主起居室優雅分隔。
    image: https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80
  - title: 柔和光影交會
    desc: 手工塗抹的威尼斯灰泥天花板，輕柔折射出胡桃木地板的溫暖色調。
    image: https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80
---

360 West 傲立於城市天際線之上，是對材質重量感與連續空間的深刻探索。此住宅專為藝術收藏家特別訂製，利用溫暖的木質折牆與高度拋高的威尼斯灰泥天花板，在平面格局中建立起深邃的幾何視覺連結。

每一處櫃體與護牆皆完美整合於建築主體之中。牆面上的波浪胡桃木面板巧妙隱藏了通往次臥及訂製更衣間的暗門，而廚房核心則是一座完全由卡拉卡塔紫大理石雕刻而成的巨大懸浮中島，呈現如潑墨山水般的藝術焦點。

透過寬幅滑動推拉門的設計，室內生活區域流暢地延伸至寬廣的石灰華連續露台，將各個方向的高空全景盡收眼底。這是在精湛手工藝與極簡主義空間對話中的完美體現。`,

  "b-studio.md": `---
id: b-studio
title: B STUDIO
subtitle: 高對比度單色調創意閣樓工作室
heroImage: https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1920&q=80
sizeCategory: Small
location: 比利時安特衛普
sector: 工作空間
size: 145 平方米
year: 2023
materials: 白色水磨石、噴砂壓克力、氧化鐵、啞光烤漆
quote: 通過嚴格限制色彩色調，我們創造出一個專注於自然陰影與原始形態的建築視角。
gallery:
  - https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80
highlights:
  - title: 半透明隔板屏風
    desc: 特製波紋透光隔音聚合材料製成的屏風，輕柔漫射自然光並抑制環境噪音。
    image: https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80
---

B Studio 專為高階設計繪圖工作而訂製，巧妙地運用了陰影投射與極富張力的單色塊體。白色水磨石地板穩固地支撐著深色的訂製啞光黑收納立柱，將個人辦公桌與辦公會議區域優雅分隔。

寬幅半透明隔板由精密波紋壓克力製成，使外部自然採光在寬敞的開放式工作空間內流暢舒展開來，確保了高效率、富專注度的極簡藝術創作氛圍。`,

  "h-house.md": `---
id: h-house
title: H HOUSE
subtitle: 板模混凝土與雪松木板交織的別墅展館
heroImage: https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80
sizeCategory: Extra Large
location: 比利時布魯塞爾
sector: 私人住宅
size: 560 平方米
year: 2024
materials: 噴砂石灰石、板模混凝土、雪松木格柵、木瓦炭黑鋁
quote: 我們的初衷是消除邊界，營造溫润自然且富有肌理的舒緩儀式，讓綠意庭園與溫潤石材融為一體。
gallery:
  - https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80
highlights:
  - title: 無界內外交融
    desc: 優雅飛簷平屋頂如建築雨傘般伸展，確保在綿密雨季中玻璃移門亦可全然開敞。
    image: https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80
  - title: 澄澈光井浴室
    desc: 厚重、手工鑿刻的石灰石淋浴牆面，承接由大面積頂部光井瀉落的自然採光。
    image: https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80
---

H House 是一座平緩展開的現代主義鋼筋混凝土展示別墅，深嵌於成熟高挺林林的圍繞之中。住宅以三個基石般的噴砂混凝土墩柱作為大膽的幾何支撐，透過超薄金屬邊框的大片滑動玻璃，完全對庭園景觀敞開。

室內生活平面隨空間節奏層層鋪展，四周環繞著溫暖優雅的雪松格柵護牆板，配以表面具有柔和細密肌理的沙石地板。無縫軌道的口袋推拉門在徹底收攏時隱於無形，一瞬間將奢華客廳與淡水室外泳池打通為連續、通風的絕美休閒平台。`,

  "k-retreat.md": `---
id: k-retreat
title: K RETREAT
subtitle: 風吹沙丘中隱世的燒杉木板築別墅
heroImage: https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1920&q=80
sizeCategory: Small
location: 比利時克諾克
sector: 私人住宅
size: 115 平方米
year: 2024
materials: 燒杉落葉松、手切花崗岩、熟鐵、漂白雲杉
quote: 設計探索了深沉黑燒落葉松瓦板與溫暖漂白雲杉木材間的詩意對話，呼喚純粹安寧。
gallery:
  - https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1618219942942-be914a742382?auto=format&fit=crop&w=1200&q=80
highlights:
  - title: 花崗岩沙丘石床
    desc: 巨大的未加工手鑿花崗岩結構作為地台及壁爐，賦予空間厚重的觸覺重量與溫暖。
    image: https://images.unsplash.com/photo-1618219942942-be914a742382?auto=format&fit=crop&w=800&q=80
---

K Retreat 掩映在比利時克諾克海邊被海風緩慢吹拂的淡金沙丘之中，是一座將避世修心理念貫徹到極致的極簡單層平房。主體外壁由手工黑炭煙燻燒杉落葉松裝飾，沉默融入海濱景觀。

起居部分通體運用銀白色系雲杉木材包裹，木與木的有機對接傳達了純樸海邊避風木屋的安詳神韻。與其黑炭色外觀對應，內置的花崗岩地爐則散發幽暗深沈的溫情。`,

  "m-apartment.md": `---
id: m-apartment
title: M APARTMENT
subtitle: 古典紳士色調，深色石材與青銅雕琢的都市聖所
heroImage: https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1920&q=80
sizeCategory: Medium
location: 比利時根特
sector: 私人住宅
size: 210 平方米
year: 2023
materials: Pietra di Cardosa 黑色石板、煙燻黑橡木、拉絲古青銅、亞麻粘土灰泥
quote: 透過精選寂靜、富有觸摸質感的天然奢華石材，我們打造了一座供精神深度休養的現代都市修道院。
gallery:
  - https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80
highlights:
  - title: 煙燻橡木壁爐
    desc: 深色煙燻橡木背牆與精密的手雕防爆古拉絲青銅細線相嵌，形成冷冽的爐側視軸。
    image: https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80
  - title: 靜音亞麻臥房
    desc: 精準咬合的臥室橡木懸浮儲物護牆與精心調製的磨砂漫射光，過濾喧囂。
    image: https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80
---

M Apartment 位於根特市中心一座歷史古蹟建築內，是一處極度安寧、靜謐的精緻奢華避世隱居之所。業主極度渴望從繁忙吵鬧的都市街景中獲得徹底的感官隔開與精神平靜，促使工作室採用更富包裹感、如深空般寂靜的設計美學。

所有的牆體表面均覆以特別設計的亞麻質地粘土灰泥，其蜂窩細微孔隙可有效吸收高頻雜音與直射多餘採光。在住宅的主廚區，一塊巨大的 Pietra di Cardosa 深灰黑天然石板雕琢而成的沉降式中島穩坐於地板之上。`,

  "o-pavilion.md": `---
id: o-pavilion
title: O PAVILION
subtitle: 實驗性清水混凝土景觀水池別墅
heroImage: https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80
sizeCategory: Medium
location: 比利時根特
sector: 私人住宅
size: 260 sqm
year: 2022
materials: 清水混凝土、天然胡桃木面板、黑色碳素鋼、池水景觀鏡
quote: 清水混凝土提供了不朽的體量質量；溫潤的胡桃木注入了人性親密。結合起來，它們圍繞光影折射編排生活。
gallery:
  - https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80
highlights:
  - title: 幾何格柵胡桃頂
    desc: 精密咬合的實心胡桃木天花格柵，巧妙內嵌嵌入式無頻閃條形LED光源，舒緩視角。
    image: https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80
---

O Pavilion 是一座融合了個人沙龍和微型藏書閣的實驗性清水混凝土湖畔別墅，優雅懷抱著一灣長條室外游水池。室內設計大量施加極具天然紋理的松木模板現澆混凝土，以及一整面延伸至天花頂部的原切胡桃木木飾面，塑造出高質感、具原野呼喚感的生活殼體。`,

  "stable.md": `---
id: stable
title: STABLE
subtitle: 17世紀古老馬廄改裝的氛圍感精緻餐廳
heroImage: https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80
sizeCategory: Medium
location: 比利時安特衛普
sector: 餐飲與款待空間
size: 380 平方米
year: 2024
materials: 古董回收磚瓦、質感手作灰泥、帝國大理石、比利時亞麻布
quote: 我們渴望致敬這座17世紀古老馬車驛站留下的厚重歲月痕跡，同時注入俐落精確、高質感的當代精奢語言。
gallery:
  - https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80
highlights:
  - title: 帝國核心石吧台
    desc: 一座由一整塊高山帝國黑大理石手工雕琢而成的島狀吧台，矗立於火紅斑駁的古磚壁爐前。
    image: https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80
  - title: 歷史歲月拱券
    desc: 擁有四百年歷史的馬車舍拱頂在精確隱藏的長條暖黃 LED 渲染下，散發迷人質感。
    image: https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80
---

Stable 是一家位於安特衛普市郊古老莊園馬車驛站內的高端款待主廚美學餐廳。核心的空間改造策略在於忠實保護並雕琢原有厚重剝落古磚穹頂的人文底蘊，與此同時置入拉絲不鏽鋼和精刻黑金巨石。

室內的餐區被重磅、觸覺粗糲的深色比利時純亞麻巨幅落布簾幕有序分割。這使得用餐場景既保有大跨度歷史古建特有的高挑與奢華通氣，又兼備精細的私人沙龍溫情，將每一張純黑實木長桌巧妙庇護為專屬隔間。`,

  "v-villa.md": `---
id: v-villa
title: V VILLA
subtitle: 依山而建的不對稱現代奢華別墅
heroImage: https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1920&q=80
sizeCategory: Extra Large
location: 比利時列日
sector: 私人住宅
size: 680 平方米
year: 2024
materials: 汝拉石灰岩、橡木鋸齒面板、拋光不銹鋼、古銅色大滑動玻璃
quote: 順著崖壁向下起伏展開，V Villa 宛如一塊從大地深處雕琢而出的汝拉石灰岩，牢牢鎖住北歐柔和斜陽。
gallery:
  - https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80
  - https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80
highlights:
  - title: 崖邊四米飄懸結構
    desc: 巨大的板模現澆混凝土懸臂向外自由延伸挑出超過四米，仿若無重力漂浮於繁茂樹梢上。
    image: https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80
---

V Villa 不對稱地沿著崖壁向下起伏階梯展開，座落在列日一帶最陡峭崎嶇的林海邊緣，通過極高淨空起居格局擁抱無盡的原野景致。它是對奢華石灰石材厚重份量感的極致呈現。`
};

// Main execution process
function build() {
  console.log("Commencing static build sequence...");
  
  const distDir = './dist';
  
  // Create folders: base, en, and zh
  fs.mkdirSync(distDir, { recursive: true });
  fs.mkdirSync('./dist/en', { recursive: true });
  fs.mkdirSync('./dist/en/projects', { recursive: true });
  fs.mkdirSync('./dist/zh', { recursive: true });
  fs.mkdirSync('./dist/zh/projects', { recursive: true });
  
  // Setup source markdown folders
  const baseEnFolder = './obsidian-vault/projects/en';
  const baseZhFolder = './obsidian-vault/projects/zh';
  
  fs.mkdirSync(baseEnFolder, { recursive: true });
  fs.mkdirSync(baseZhFolder, { recursive: true });
  
  // Bootstrap English files from root ./projects if empty
  if (fs.readdirSync(baseEnFolder).length === 0 && fs.existsSync('./projects')) {
    fs.readdirSync('./projects').forEach(file => {
      if (file.endsWith('.md')) {
        fs.copyFileSync(path.join('./projects', file), path.join(baseEnFolder, file));
      }
    });
  }
  
  // Bootstrap Chinese files if empty
  if (fs.readdirSync(baseZhFolder).length === 0) {
    Object.keys(DEFAULT_ZH_TRANSLATIONS).forEach(file => {
      fs.writeFileSync(path.join(baseZhFolder, file), DEFAULT_ZH_TRANSLATIONS[file], 'utf-8');
    });
  }
  
  // Copy assets and images inside output
  if (fs.existsSync('./assets')) {
    console.log("Syncing root assets directory...");
    copyFolderSync('./assets', './dist/assets');
  }
  
  // ⭐ 【關鍵修復】自動把 obsidian-vault 內的 images 複製到 dist/image (符合你前端期待的單數 image)
  const vaultImagesPath = './obsidian-vault/images';
  if (fs.existsSync(vaultImagesPath)) {
    console.log("📌 偵測到 Obsidian 圖片庫，正在自動同步到 dist/image 目錄...");
    copyFolderSync(vaultImagesPath, './dist/image');
  } else if (fs.existsSync('./images')) {
    // 備用方案：如果外層有 images 也幫你搬過去
    copyFolderSync('./images', './dist/image');
  }
  
  // Read core templates
  const homeTemplate = fs.readFileSync('./templates/index.html', 'utf-8');
  const archiveTemplate = fs.readFileSync('./templates/portfolio.html', 'utf-8');
  const detailsTemplate = fs.readFileSync('./templates/project.html', 'utf-8');
  const aboutTemplate = fs.readFileSync('./templates/about.html', 'utf-8');
  
  const languages = ['en', 'zh'];
  const compiledProjectLists = {};
  
  for (const lang of languages) {
    const langFolder = lang === 'en' ? baseEnFolder : baseZhFolder;
    const projectFiles = fs.readdirSync(langFolder).filter(f => f.endsWith('.md'));
    const projects = [];
    
    for (const file of projectFiles) {
      const filePath = path.join(langFolder, file);
      const rawContent = fs.readFileSync(filePath, 'utf-8');
      const { data, content } = parseMarkdown(rawContent);
      
      // Word/character limit validation with YELLOW console warning
      const count = getWordCount(content);
      if (count < 100) {
        console.log(`\x1b[33m[Warning] ${file} 字數不足 100 字，可能影響 SEO。\x1b[0m`);
      }
      
      const normalizedHeroImage = normalizeUrl(data.heroImage);
      const normalizedGallery = Array.isArray(data.gallery) 
        ? data.gallery.map(img => normalizeUrl(img)) 
        : [];
      const normalizedHighlights = Array.isArray(data.highlights)
        ? data.highlights.map(hl => ({
            ...hl,
            image: normalizeUrl(hl.image)
          }))
        : [];
      
      const specs = [
        { key: lang === 'zh' ? '座落地點' : 'LOCATION', value: data.location },
        { key: lang === 'zh' ? '項目類型' : 'SECTOR', value: data.sector },
        { key: lang === 'zh' ? '面積大小' : 'SIZE', value: data.size },
        { key: lang === 'zh' ? '完工年份' : 'YEAR COMPLETED', value: data.year },
        { key: lang === 'zh' ? '精工材質' : 'MATERIALS', value: data.materials }
      ];
      
      projects.push({
        ...data,
        heroImage: normalizedHeroImage,
        gallery: normalizedGallery,
        highlights: normalizedHighlights,
        specs,
        description: content,
        descriptionHtml: formatMarkdownToHtml(content)
      });
    }
    
    // Sort projects
    projects.sort((a, b) => {
      const yearA = parseInt(a.year, 10) || 0;
      const yearB = parseInt(b.year, 10) || 0;
      if (yearB !== yearA) {
        return yearB - yearA;
      }
      return (a.title || '').localeCompare(b.title || '');
    });
    
    compiledProjectLists[lang] = projects;
    console.log(`Successfully parsed ${projects.length} architectural documents for language [${lang}].`);
  }
  
  // Compile and publish pages for each language
  for (const lang of languages) {
    const projects = compiledProjectLists[lang];
    const otherLang = lang === 'en' ? 'zh' : 'en';
    
    const projectsJson = JSON.stringify(projects.map(p => ({
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      heroImage: p.heroImage,
      sizeCategory: p.sizeCategory,
      specs: p.specs
    })));
    
    // Function to localize all URLs dynamically for page links inside the current language folder
    const localizeHtml = (rawHtml) => {
      // 1. Process lang specific HTML replacement & language buttons
      let html = injectLanguageUI(rawHtml, lang);
      
      // 2. Localize root link / -> /lang/index.html
      html = html.replace(/href="\/"/g, `href="/${lang}/index.html"`);
      html = html.replace(/href="\/index\.html"/g, `href="/${lang}/index.html"`);
      html = html.replace(/href="\/index\.html#/g, `href="/${lang}/index.html#`);
      
      // 3. Localize other root-level links
      html = html.replace(/href="\/about\.html"/g, `href="/${lang}/about.html"`);
      html = html.replace(/href="\/portfolio\.html"/g, `href="/${lang}/portfolio.html"`);
      
      // 4. Map project URLs from /portfolio/project-id.html -> /lang/projects/project-id.html
      html = html.replace(/href="\/portfolio\/([a-zA-Z0-9_-]+)\.html"/g, `href="/${lang}/projects/$1.html"`);
      html = html.replace(/\/portfolio\/{{nextProjectId}}\.html/g, `/${lang}/projects/{{nextProjectId}}.html`);
      
      // 5. Replace inline dynamic JS navigation links in slider elements
      html = html.replace(/`\/portfolio\/\$\{PROJECT_DATA\[currentSlide\]\.id\}\.html`/g, '`/' + lang + '/projects/${PROJECT_DATA[currentSlide].id}.html`');
      html = html.replace(/`\/portfolio\/\$\{proj\.id\}\.html`/g, '`/' + lang + '/projects/${proj.id}.html`');
      
      // Localized search trigger redirect helper
      html = html.replace(/item\.href = `\/portfolio\/\$\{proj\.id\}\.html`;/g, `item.href = \`/${lang}/projects/\${proj.id}.html\`;`);
      
      // 6. Perform interface translations if lang is Chinese (zh)
      if (lang === 'zh') {
        // Nav Links (English to Chinese)
        html = html.replace(/>ABOUT<\/a>/g, '>關於我們</a>');
        html = html.replace(/>PORTFOLIO<\/a>/g, '>設計作品</a>');
        html = html.replace(/>PROCESS<\/a>/g, '>設計流程</a>');
        html = html.replace(/>CONTACT<\/a>/g, '>聯絡我們</a>');
        html = html.replace(/<span>SEARCH<\/span>/g, '<span>搜尋作品</span>');
        html = html.replace(/>CLOSE<\/button>/g, '>關閉</button>');
        html = html.replace(/>CLOSE PANEL<\/button>/g, '>關閉面板</button>');
        html = html.replace(/>CLOSE PROFILE<\/button>/g, '>關閉檔案</button>');

        // Brand Subtitle
        html = html.replace(/ARCHITECTURE & INTERIOR/g, '建築與室內設計');

        // Titles/Descriptions and SEO
        html = html.replace(/<title>Dieter Vander Velpen Architects \| Luxury Portfolio<\/title>/g, '<title>HENRY LEE DESIGN | 奢華室內建築設計作品集</title>');
        html = html.replace(/<title>Portfolio \| Dieter Vander Velpen Architects<\/title>/g, '<title>設計作品 | HENRY LEE DESIGN 室內建築團隊</title>');
        html = html.replace(/<title>About The Team \| Dieter Vander Velpen Architects<\/title>/g, '<title>關於我們 | HENRY LEE DESIGN 專業設計團隊</title>');
        html = html.replace(/<title>{{title}} \| Dieter Vander Velpen Architects<\/title>/g, '<title>{{title}} | HENRY LEE DESIGN 精選室內建築設計</title>');

        // Homepage Specific Texts
        html = html.replace(/SELECTED WORK/g, '精選作品');
        html = html.replace(/THE PORTFOLIO/g, '設計作品集');
        html = html.replace(/FURTHER EXPLORATION/g, '深度探索');
        html = html.replace(/FROM VISION TO ARCHITECTURAL REALITY\./g, '從概念到設計的完美落實');
        html = html.replace(/DISCOVER OUR PORTFOLIO/g, '探索我們的設計作品集');
        html = html.replace(/STUDIO PROFILE/g, '事務所簡介');
        html = html.replace(/MEET THE TEAM/g, '認識團隊');
        html = html.replace(/OUR DESIGN PROCESS/g, '我們的設計流程');
        html = html.replace(/OUR PROCESS/g, '我們的設計流程');
        html = html.replace(/\bDETAIL\b/g, '展開細節');
        
        // Carousel Buttons
        html = html.replace(/>PREV<\/span>/g, '>上一頁</span>');
        html = html.replace(/>NEXT<\/span>/g, '>下一頁</span>');

        // Search Overlay
        html = html.replace(/DESIGN REGISTRY SEARCH ENGINE/g, '設計檔案搜尋引擎');
        html = html.replace(/placeholder="ENTER LOCATION, MATERIAL, OR SCALE \(E.G. WALNUT, ANTWERP, MEDIUM\)\.\.\."/g, 'placeholder="輸入工程地點、主要材質或規模結構（例如：胡桃木、安特衛普、中型）..."');
        html = html.replace(/SUGGESTED FILTERS:/g, '推薦篩選:');
        html = html.replace(/>ANTWERP<\/button>/g, '>安特鋪</button>');
        html = html.replace(/>WALNUT<\/button>/g, '>胡桃木</button>');
        html = html.replace(/>MARBLE<\/button>/g, '>大理石</button>');
        html = html.replace(/>MEDIUM<\/button>/g, '>中型</button>');
        html = html.replace(/ENTER MATTERS IN THE INPUT LINE TO RETRIEVE SPECIMENS\.\.\./g, '請在此鍵入關鍵詞以調取相應的設計樣地範本...');
        html = html.replace(/NO COMPATIBLE ARCHITECTURAL CONSTRUCTS FOUND FOR THIS CRITERION\./g, '未尋得符合該篩選標準之建築設計作品。');

        // Portfolio Navigation & Filtering
        html = html.replace(/>\s*HOME\s*<\/a>/g, '>返回首頁</a>');
        html = html.replace(/BACK TO HOMEPAGE/g, '返回首頁');
        html = html.replace(/Our everyday work is presented here, we do what we love, <br\/>\s*We design what you deserve/g, '此處呈現我們的日常匠藝心血。在熱愛的設計中砥礪前行，<br/>為您打造理想的空間詩篇。');
        html = html.replace(/>ALL<\/span>/g, '>全部</span>');
        html = html.replace(/>EXTRA LARGE<\/span>/g, '>超大型</span>');
        html = html.replace(/>LARGE<\/span>/g, '>大型</span>');
        html = html.replace(/>MEDIUM<\/span>/g, '>中型</span>');
        html = html.replace(/>SMALL<\/span>/g, '>小型</span>');
        html = html.replace(/No architectural models found in this scale/g, '暫無該規模之建築模型設計成果');

        // Cards (VIEW REVEAL & VIEW MODEL)
        html = html.replace(/VIEW REVEAL/g, '探索細節');
        html = html.replace(/VIEW MODEL/g, '查看實景');

        // About page specific texts
        html = html.replace(/PEOPLE & CULTURE/g, '人本與文化');
        html = html.replace(/THE TEAM/g, '尊尚團隊');
        html = html.replace(/STUDIO ALIGNMENT/g, '事務所核心價值');
        html = html.replace(/OUR PHILOSOPHY/g, '我們的設計哲學');
        html = html.replace(/TOTAL CONSTRUCT/g, '整全構立');
        html = html.replace(/LIFESTYLE ERGONOMICS/g, '生活人體工學');
        html = html.replace(/HARMONIOUS FLOW & QI/g, '東方智意：風水與空間理氣');
        html = html.replace(/PRECISION LIGHTING/g, '精準光調控制');

        html = html.replace(/STUDIO CORES/g, '團隊精銳');
        html = html.replace(/MEET THE LEADERSHIP/g, '團隊介紹');
        html = html.replace(/CLICK MEMBER FOR COMPREHENSIVE PROFILE/g, '點選成員照片以調閱其詳細背景履歷');
        html = html.replace(/READ BIOGRAPHY/g, '調閱履歷');
        html = html.replace(/FOUNDER & LEAD ARCHITECT/g, '創辦人兼首席建築師');
        html = html.replace(/MANAGING DIRECTOR \/ PARTNER/g, '董事總經理兼合夥人');
        html = html.replace(/project manager/g, '項目施工經理');
        html = html.replace(/BIOGRAPHY/g, '詳細個人介紹');

        // Contact / Careers section in About page
        html = html.replace(/START A DIALOGUE/g, '開啟尊榮設計對話');
        html = html.replace(/EXPERTISE TAILORED TO YOU/g, '專屬於您的空間策劃');
        html = html.replace(/Ready to transform your property\? Our seasoned design team is here to translate your lifestyle into exceptional interior reality\. Connect with our studio, share your preliminary site layouts or blueprints, and let our experts structure a bespoke design solution tailored exclusively for you\./g, '渴望為您的物業展開華麗蛻變？我們經驗豐沛的設計團隊已蓄勢待發，旨在將您的生活追求點石成金為極致的室內美學實景。歡迎隨時同我們的事務所取得聯繫，分享您的原始空間平面圖或設計想法。讓我們的專家團隊親自為您規劃最能彰顯個人格調的專屬高訂方案。');
        html = html.replace(/>CONTACT US<\/button>/g, '>與我們聯絡</button>');
        html = html.replace(/Please submit details directly to info@henrylee.com.hk \(Address Copied to Clip\)/g, '或請直接電子郵件提交細節至 info@henrylee.com.hk（地址已自動複製至您的剪貼板）');
        html = html.replace(/OFFICE EMAIL COPIED/g, '聯絡信箱複製成功');

        // Project dynamic specs details
        html = html.replace(/BACK TO PORTFOLIO/g, '返回作品集');
        html = html.replace(/SPECIFICATION SHEET/g, '項目工程規格');
        html = html.replace(/SCROLL TO COMMENCE STUDY ↓/g, '向下捲動開始探索工程實錄 ↓');
        html = html.replace(/LOCATION/g, '工程地點');
        html = html.replace(/SECTOR/g, '工程類別');
        html = html.replace(/SIZE/g, '項目面積');
        html = html.replace(/YEAR COMPLETED/g, '落成年份');
        html = html.replace(/MATERIALS/g, '主要建材');
        html = html.replace(/DESIGN REPORT/g, '設計理念報告');
        html = html.replace(/⎯ HENRY LEE, STUDIO PRINCIPAL/g, '⎯ HENRY LEE, 首席設計主持人');
        html = html.replace(/IMMERSIVE EXPOSURE/g, '沉浸式實物寫真');
        html = html.replace(/MORE IMAGES/g, '更多圖片');
        html = html.replace(/CLICK TO EXPAND DETAILS/g, '點擊展開細節');

        // Lightbox
        html = html.replace(/PORTALS — ARCHIVAL VIEW/g, '全螢幕藝廊 — 珍貴現場紀實');
        html = html.replace(/EXIT VEIL/g, '退出全螢幕');
        html = html.replace(/HENRY LEE DESIGN LAB — INTERACTION ENGINE/g, 'HENRY LEE DESIGN LAB — 實景互動模組');

        // Next works block
        html = html.replace(/NEXT RESIDENTIAL PROJECT →/g, '探索下一個精彩作品 →');

        // Replacing dynamic JS localized values inside client side files
        html = html.replace(/"project manager"/g, '"首席工程經理"');
        html = html.replace(/text-neutral-400 uppercase">project manager/g, 'text-neutral-400 uppercase">項目施工經理');
        html = html.replace(/FOUNDER & LEAD ARCHITECT/g, '創辦人兼首席建築師');
        html = html.replace(/MANAGING DIRECTOR \/ PARTNER/g, '董事總經理兼合夥人');

        // Complex multiline text replacements
        html = html.replace(/Let’s create <br \/>\s*something <br \/>\s*timeless\. <br \/>\s*Enduring, <br \/>\s*quiet luxury\./g, '攜手締造<br />永恆不朽的傑作。<br />彰顯歷久彌新的<br />靜奢之美。');
        html = html.replace(/Henry Lee Design Ltd, <br \/>\s*Hong Kong based architecture <br \/>\s*interior office specializing <br \/>\s*in high end residential <br \/>\s*& commercial design\./g, 'HENRY LEE DESIGN LTD，<br />總部位於香港的室內建築設計事務所，<br />專事高端住宅與奢華商業空間設計。');
        
        html = html.replace(/We orchestrate every layer of the volume, from architectural layout to custom millwork details\. By bespoke-drafting wardrobes, architectural hardware, and feature tables, our spaces achieve an unyielding sculptural cohesion\./g, '我們細緻雕琢空間的每一個維度，從宏觀佈局到極致木作大樣。透過對高訂衣櫃、五金構件及特色家具的量身設計，使空間展現出無比契合的立體凝聚力。');
        html = html.replace(/We design spaces around the organic rhythm of your daily routine\. By optimizing spatial flow, spatial transitions, and functional ergonomics, we ensure your home operates effortlessly, turning everyday habits into a seamless experience\./g, '我們圍繞您日常作息的自然律動來規劃空間。藉由優化動線流向、過渡轉折以及功能人體工學，確保您的居所流暢運轉，將日常瑣事化為優雅的無縫體驗。');
        html = html.replace(/We integrate traditional spatial wisdom with modern architecture to optimize energy flow\. By meticulously planning layouts, circulation, and material placement, we enhance the home's Qi "Feng Shui" —balancing light, air, and orientation to craft an environment that actively fosters prosperity, health, and lasting peace\./g, '我們將傳統的風水智慧與現代建築學深度融合。透過精準規劃空間佈局、生活動線與材質擺設，我們全面優化整體的「氣場」運行，完美調和光影、空氣與座向，為您構築一個助旺事業、裨益健康且和諧雋永的福居。');
        html = html.replace(/We engineer lighting to elevate the functionality and mood of every room\. Through strategic architectural layering, concealed LEDs, and controlled accent fixtures, we transform how materials look and how spaces feel throughout the day\./g, '我們精心設計採光與照明，昇華每一間居室的機能與意境。通過巧妙的建築光影層次、隱藏式光源及精緻的重點燈具，重新定義了材質表面以及空間随着天光推移的獨特質感。');

        html = html.replace(/Honed by his design education in London, Henry brings over 12 years of expertise in layout planning, technical execution, and rigorous site supervision\. Driven by a passion for photography, he brings a unique, artistic eye to every project—mastering light, shadow, and architectural balance\.\\n\\nNow operating across Vancouver and Hong Kong, Henry crafts premium residential and commercial spaces that bridge two distinct worlds\. His signature style seamlessly weaves the raw beauty of the Pacific Northwest—rich organic tones and rugged textures—with the refined, high-efficiency luxury of metropolitan living, creating timeless environments with a global perspective\./g, 'Henry 在倫敦接受了深厚且嚴謹的設計教育，並擁有超過 12 年在空間佈局規劃、工程技術執行及嚴格工地現場監管領域的專業經驗。對攝影與光影極致美感的熱愛，賦予了他獨特而富有藝術感的主觀視角——從而完美掌控每個空間中的自然採光、陰影層次及建築構圖的平衡。\\n\\nHenry 目前在溫哥華及香港兩地主持設計，致力於在兩大風格迥異的都市間架起設計橋梁。他的標誌性手法是將加拿大太平洋西北部原始宏偉的大自然氣息——如暖色有機木料和粗糲天然質地——同中子大都市極致講究、高效率高實用底蘊的頂級生活格調完美融合，打造極具國際宏觀視野與恆久價值的私享生活藝術空間。');
        html = html.replace(/Winifred manages studio business development, strategic coordination, and hong kong & vancouver workspace integrations\. Backed by solid management consultancy tenures in Hong Kong, she governs administrative and client-facing affairs for Henry Lee Design, keeping construction logs on schedule\./g, 'Winifred 負責主持事務所的全球商務拓展、跨區域戰略資源協調，以及香港和溫哥華雙總部的跨國運作融合。憑藉著此前在香港知名管理諮詢機構積累的深厚經驗，她全面統籌主持 HENRY LEE DESIGN 的行政與客戶對接工作，確保設計工程及現場進度按最嚴格的工期順利推進。');
        html = html.replace(/Our construction management unit oversees on-site execution, combining schedule optimization with rigorous quality control\. By coordinating a trusted network of specialist trades and dedicated subcontractors—from master joiners to precision stone masons—we translate design concepts into flawless physical forms, safely and seamlessly\./g, '我們的專業施工管理部門全力監理工地現場落地，將緊湊的工程進度管理與嚴苛的極致品質控制做整全性的結合。通過調動和對接我們長期信賴的專屬高品質施工工匠團隊與專業分包商网络——從大師級高訂木匠商到高精大理石砌築工匠——力求將設計手稿中的每一筆唯美線條，安全無瑕地具象化為實體建築精品。');
        html = html.replace(/We design what you deserve — timeless, tailored sanctuaries\./g, '因心而創 · 尊您所享 ⎯ 靜奢大成之私屬靜謐居所。');
        html = html.replace(/True architectural luxury is an absolute alignment of client intent with strict engineering\./g, '真正的奢華建築，是將客戶內在的心靈追求與一絲不苟的精細工程技術，達成毫無保留的和諧統一。');
        html = html.replace(/Precision on the blueprint means nothing without absolute stewardship and rigorous fidelity on the active construction site\./g, '若缺乏在工地現場的匠心堅守與精湛落款，圖紙上的毫釐精準也將失去靈魂。');

        // Design process translations
        html = html.replace(/STRATEGIC LAYOUT & CONCEPT/g, '第一階段：空間佈局與概念定義');
        html = html.replace(/Timeline: 2 – 3 Weeks/g, '項目週期：2 – 3 週');
        html = html.replace(/Scope & Delivery:/g, '範疇與交付成果：');
        html = html.replace(/Rapid Diagnostic:/g, '即時現場勘測：');
        html = html.replace(/Immediate on-site survey, spatial diagnosis, and fast-track alignment on budget and hard move-in deadlines\./g, '進駐現場進行精確度量與結構診斷，快速鎖定項目預算與入伙死線。');
        html = html.replace(/Layout Optimization:/g, '空間坪效極大化：');
        html = html.replace(/Draft high-efficiency space-planning options within days to maximize usable floor area and volumetric efficiency\./g, '數天內策劃出高坪效的空間規劃方案，極大化提升實用率，優化生活動線。');
        html = html.replace(/Visual Direction:/g, '視覺美學方向：');
        html = html.replace(/High-fidelity 3D renderings and immediate physical moodboard presentation for quick aesthetic sign-off\./g, '繪製高保真 3D 空間效果圖，並搭配實物物料板，以便客戶即時拍板確立風格。');
        html = html.replace(/Management Submission:/g, '物業報批遞交：');
        html = html.replace(/Immediate preparation and submission of architectural layouts to property management or landlord teams for rapid vetting\./g, '火速整理全套佈局圖紙，即時向屋宇管理處或業主團隊提交裝修審批申請。');

        html = html.replace(/DETAIL DESIGN & TECHNICAL INTEGRATION/g, '第二階段：細節深化與機電整合');
        html = html.replace(/Timeline: 3 – 4 Weeks/g, '項目週期：3 – 4 週');
        html = html.replace(/Fast-Track Sourcing:/g, '高階物料速選：');
        html = html.replace(/Express selection of premium finishes, stones, lighting fixtures, and sanitary ware with optimized lead times to avoid supply chain delays\./g, '精選供期穩定或有現貨的高階物料、石材、燈具及衛浴，杜絕因遲貨導致的工期延誤。');
        html = html.replace(/MEP Coordination:/g, '隱形工程協調：');
        html = html.replace(/Simultaneous integration of complex HVAC, smart home automation, and electrical layouts into clean architectural planes\./g, '同步進行中央冷氣機電、智能係統與燈位插座的深度整合，隱匿於俐落的線條之中。');
        html = html.replace(/Construction Drawings:/g, '全套施工圖紙：');
        html = html.replace(/Rapid production of a comprehensive drawing package—including reflected ceiling plans, power layouts, and detailed millwork sections—for immediate contractor bidding\./g, '火速出產完整的施工大樣圖紙套裝（包括天花、機電及全訂製木作圖），以便判頭即時精確報價。');

        html = html.replace(/SITE MANAGEMENT & CONSTRUCT/g, '第三階段：現場施工與分判商統籌');
        html = html.replace(/Timeline: 2 – 5 Months \(Depending on project scale and structural complexity\)/g, '項目週期：2 – 5 個月 (視乎物業規模與結構複雜度而定)');
        html = html.replace(/Overlapping Schedules:/g, '工序交叉並行：');
        html = html.replace(/Overlapping demolition, MEP first-fix, and off-site millwork fabrication to compress the critical path\./g, '將現場清拆、水電暗喉與工廠木作預製「同步並行」，極速壓縮整體工期。');
        html = html.replace(/Trade Synchronization:/g, '專科判頭調配：');
        html = html.replace(/Hyper-coordinated management of specialized subcontractors \(master joiners, masons, electricians\) to optimize daily site efficiency and restricted working hours\./g, '嚴格配合物業的施工時間限制，精準調配長期合作的頂尖分判商團隊（木工、石材、電工）進場。');
        html = html.replace(/Micro-Supervision:/g, '現場微觀管理：');
        html = html.replace(/Daily site coordination and weekly milestone tracking to prevent variation orders, ensure rigorous quality standards, and guarantee on-time delivery\./g, '每日現場緊盯施工細節，每週進行進度審計，確保零改動、零延誤，忠實還原設計方案。');

        html = html.replace(/FF&E CURATION & SITE HANDOVER/g, '第四階段：軟裝策展與完美交付');
        html = html.replace(/Timeline: Executed in tandem with Part 03 \(Final On-Site Styling: 3 – 5 Days\)/g, '項目週期：與第三階段中後期同步開展 (最終現場陳設：3 – 5 天)');
        html = html.replace(/Parallel Procurement:/g, '平行採購方案：');
        html = html.replace(/Furniture, custom rugs, fabrics, and decorative art are ordered during Part 02 and tracked continuously alongside site progress\./g, '早在設計第二階段已同步下單採購活動家具、窗簾及燈具，配合施工進度準時抵達現場。');
        html = html.replace(/Express Installation:/g, '極速現場陳設：');
        html = html.replace(/White-glove logistical staging, loose furniture assembly, art hanging, and lighting fine-tuning completed within days\./g, '數天內統籌一體化物流進場、家具組裝、藝術品掛牆與燈光微調，迅速完成空間定調。');
        html = html.replace(/Snagging & Handover:/g, '高效執漏驗收：');
        html = html.replace(/Fast-track defect listing and immediate rectification for a pristine, turn-key handover, ensuring a seamless move-in experience\./g, '進行嚴格 of 工程驗收與火速執漏跟進，即時移交鑰匙，實現真正「即交接即入住」。');
        html = html.replace(/進行嚴格 of 工程驗收與火速執漏跟進，即時移交鑰匙，實現真正「即交接即入住」。/g, '進行嚴格的工程驗收與火速執漏跟進，即時移交鑰匙，實現真正「即交接即入住」。');
      }
      
      return html;
    };
    
    // 1. BUILD HOME PAGE
    let homeGridCol1Html = '';
    let homeGridCol2Html = '';
    
    const homeProjects = projects.slice(0, 8);
    homeProjects.forEach((proj, idx) => {
      const specSnippet = proj.specs && proj.specs[0] ? `${proj.sizeCategory} PANEL / ${proj.specs[0].key}: ${proj.specs[0].value}` : `${proj.sizeCategory}`;
      const cardHtml = `
        <div class="group flex flex-col items-stretch">
          <a href="/${lang}/projects/${proj.id}.html" class="no-underline">
            <div class="aspect-[4/5] md:aspect-[3/4] overflow-hidden bg-stone-100 relative shadow-sm">
              <div class="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 flex items-center justify-center">
                <span class="bg-white/95 px-4 py-2 text-[8.5px] font-mono tracking-widest uppercase text-neutral-900 shadow-md">VIEW REVEAL</span>
              </div>
              <img src="${proj.heroImage}" alt="${proj.title}" class="w-full h-full object-cover brightness-[0.94] group-hover:scale-[1.03] transition-transform duration-[1.2s] ease-out" referrerpolicy="no-referrer" />
            </div>
            <div class="mt-8 flex justify-between items-baseline border-b border-stone-200/40 pb-6">
              <div>
                <span class="text-[9px] font-mono text-neutral-400 tracking-[0.25em] uppercase">${specSnippet}</span>
                <h4 class="font-serif text-lg md:text-xl text-neutral-900 tracking-[0.15em] uppercase font-light mt-2 group-hover:text-neutral-500 transition-colors">${proj.title}</h4>
              </div>
              <span class="text-[10px] font-mono tracking-widest text-neutral-300">0${idx + 1}</span>
            </div>
          </a>
        </div>
      `;
      
      if (idx % 2 === 0) {
        homeGridCol1Html += cardHtml;
      } else {
        homeGridCol2Html += cardHtml;
      }
    });
    
    let homeOutput = homeTemplate
      .replace('<!-- PROJECTS_JSON_PLACEHOLDER -->', projectsJson)
      .replace('<!-- PROJECTS_GRID_PLACEHOLDER_COL1 -->', homeGridCol1Html)
      .replace('<!-- PROJECTS_GRID_PLACEHOLDER_COL2 -->', homeGridCol2Html);
      
    // Inject hreflang alternate tags of the official domain
    homeOutput = homeOutput.replace('</head>', `  <link rel="alternate" hreflang="zh-HK" href="https://www.henrylee.com.hk/zh/index.html" />\n  <link rel="alternate" hreflang="en" href="https://www.henrylee.com.hk/en/index.html" />\n  <link rel="alternate" hreflang="x-default" href="https://www.henrylee.com.hk/zh/index.html" />\n</head>`);
      
    fs.writeFileSync(`./dist/${lang}/index.html`, localizeHtml(homeOutput), 'utf-8');
    console.log(`Published dist/${lang}/index.html successfully.`);
    
    // 2. BUILD PORTFOLIO LISTING PAGE
    let portfolioGridHtml = '';
    projects.forEach((proj) => {
      portfolioGridHtml += `
        <div class="portfolio-card group cursor-pointer flex flex-col items-stretch" data-scale="${proj.sizeCategory}">
          <a href="/${lang}/projects/${proj.id}.html">
            <div class="aspect-[3/4] overflow-hidden bg-stone-100 relative shadow-sm border border-transparent hover:border-stone-200">
              <div class="absolute inset-0 bg-black/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-center justify-center">
                <span class="bg-white/95 px-4 py-2 text-[8.5px] font-mono tracking-widest uppercase text-neutral-900 shadow-md">VIEW MODEL</span>
              </div>
              <img src="${proj.heroImage}" alt="${proj.title}" class="w-full h-full object-cover brightness-[0.93] group-hover:scale-[1.03] transition-transform duration-[1s] ease-out" referrerpolicy="no-referrer" />
            </div>
            <div class="mt-6 flex flex-col items-center text-center">
              <h4 class="font-serif text-[15px] md:text-base text-neutral-900 tracking-widest uppercase font-light group-hover:text-neutral-500 transition-colors">${proj.title}</h4>
              <p class="text-[9.5px] font-mono tracking-widest text-[#B59F7E] uppercase mt-2">${proj.sizeCategory}</p>
            </div>
          </a>
        </div>
      `;
    });
    
    let archiveOutput = archiveTemplate
      .replace('<!-- PROJECTS_JSON_PLACEHOLDER -->', projectsJson)
      .replace('<!-- PROJECTS_GRID_PLACEHOLDER_PORTFOLIO -->', portfolioGridHtml);
      
    // Inject hreflang alternate tags of the official domain
    archiveOutput = archiveOutput.replace('</head>', `  <link rel="alternate" hreflang="zh-HK" href="https://www.henrylee.com.hk/zh/portfolio.html" />\n  <link rel="alternate" hreflang="en" href="https://www.henrylee.com.hk/en/portfolio.html" />\n  <link rel="alternate" hreflang="x-default" href="https://www.henrylee.com.hk/zh/portfolio.html" />\n</head>`);
      
    fs.writeFileSync(`./dist/${lang}/portfolio.html`, localizeHtml(archiveOutput), 'utf-8');
    console.log(`Published dist/${lang}/portfolio.html successfully.`);
    
    // 3. BUILD ABOUT PAGE
    let aboutOutput = aboutTemplate.replace('<!-- PROJECTS_JSON_PLACEHOLDER -->', projectsJson);
    if (lang === 'zh') {
      aboutOutput = aboutOutput.replace(
        `Established in 2017, HENRY LEE DESIGN LTD brings over 15 years of deep interior architecture expertise. We believe that exceptional spatial experiences are born from design integrity and unyielding professional commitment. Henry and his team approach each project as a unique narrative—offering distinctive design solutions while meticulously overseeing execution alongside clients and consultants. Every space deserves its own signature. To that end, our goal is to deliver bespoke, tailored environments that ensure an unparalleled final result.`,
        `成立於 2017 年的 HENRY LEE DESIGN LTD，凝聚了超過 15 年的深厚室內建築與設計經驗。我們深信，卓越的空間體驗源於對設計美學的堅持與專業的承諾。Henry 及其團隊將每個項目視為獨一無二的空間敘事——在與業主和專業顧問團隊的緊密協作中，精心把控從概念到落實的每一步細節。我們相信每個空間都應擁有其獨特的標誌性靈魂。為此，我們致力於通過量身定制的私屬方案，為每一位客戶締造無可比擬的空間極致。`
      );
    }
    
    // Inject hreflang alternate tags of the official domain
    aboutOutput = aboutOutput.replace('</head>', `  <link rel="alternate" hreflang="zh-HK" href="https://www.henrylee.com.hk/zh/about.html" />\n  <link rel="alternate" hreflang="en" href="https://www.henrylee.com.hk/en/about.html" />\n  <link rel="alternate" hreflang="x-default" href="https://www.henrylee.com.hk/zh/about.html" />\n</head>`);
    
    fs.writeFileSync(`./dist/${lang}/about.html`, localizeHtml(aboutOutput), 'utf-8');
    console.log(`Published dist/${lang}/about.html successfully.`);
    
    // 4. BUILD PROJECT DETAILS PAGES
    projects.forEach((proj, idx) => {
      const nextProj = projects[(idx + 1) % projects.length];
      
      let highlightsHtml = '';
      if (proj.highlights && Array.isArray(proj.highlights)) {
        proj.highlights.forEach(hl => {
          highlightsHtml += `
            <div class="flex flex-col gap-5">
              <div class="aspect-[16/10] overflow-hidden bg-stone-100 shadow-sm border border-stone-200/30">
                <img src="${hl.image}" alt="${hl.title}" class="w-full h-full object-cover hover:scale-[1.01] transition-transform duration-[1.2s] ease-out" referrerpolicy="no-referrer" />
              </div>
              <h4 class="font-serif text-base md:text-lg tracking-[0.1em] uppercase font-light text-neutral-900 mt-2">${hl.title}</h4>
              <p class="text-xs text-neutral-500 font-light tracking-[0.14em] leading-[1.8] uppercase">${hl.desc}</p>
            </div>
          `;
        });
      }
      
      let galleryHtml = '';
      if (proj.gallery && Array.isArray(proj.gallery)) {
        proj.gallery.forEach((imgUrl, imgIdx) => {
          let sizeClass = 'aspect-square';
          if (imgIdx % 3 === 0) {
            sizeClass = 'aspect-[16/10] md:col-span-2';
          } else if (imgIdx % 3 === 1) {
            sizeClass = 'aspect-[3/4] md:row-span-2';
          }
          
          galleryHtml += `
            <div class="gallery-grid-panel cursor-pointer overflow-hidden group bg-stone-100 relative shadow-sm border border-stone-200/20 ${sizeClass}">
              <div class="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-center justify-center">
                <svg class="w-5 h-5 text-white/90 drop-shadow" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z"></path></svg>
              </div>
              <img src="${imgUrl}" alt="Henry Lee Design - ${proj.title} - ${imgIdx + 1}" loading="lazy" decoding="async" class="w-full h-full object-cover hover:scale-[1.02] transition-all duration-[1s] ease-out brightness-[0.98]" referrerpolicy="no-referrer" />
            </div>
          `;
        });
      }
      
      let pageHtml = detailsTemplate
        .replace(/{{title}}/g, proj.title)
        .replace(/{{subtitle}}/g, proj.subtitle)
        .replace(/{{heroImage}}/g, proj.heroImage)
        .replace(/{{location}}/g, proj.location || '')
        .replace(/{{sector}}/g, proj.sector || '')
        .replace(/{{size}}/g, proj.size || '')
        .replace(/{{year}}/g, proj.year || '')
        .replace(/{{materials}}/g, proj.materials || '')
        .replace(/{{quote}}/g, proj.quote || '')
        .replace(/{{descriptionHtml}}/g, proj.descriptionHtml || '')
        .replace(/{{highlightsHtml}}/g, highlightsHtml)
        .replace(/{{galleryHtml}}/g, galleryHtml)
        .replace(/{{nextProjectId}}/g, nextProj.id)
        .replace(/{{nextProjectTitle}}/g, nextProj.title)
        .replace(/{{nextProjectHeroImage}}/g, nextProj.heroImage)
        .replace(/{{nextProjectLocation}}/g, nextProj.location || '')
        .replace('<!-- PROJECTS_JSON_PLACEHOLDER -->', projectsJson)
        .replace('<!-- PROJECTS_GALLERY_PLACEHOLDER -->', JSON.stringify(proj.gallery || []));
        
      // Inject hreflang alternate tags of the official domain
      pageHtml = pageHtml.replace('</head>', `  <link rel="alternate" hreflang="zh-HK" href="https://www.henrylee.com.hk/zh/projects/${proj.id}.html" />\n  <link rel="alternate" hreflang="en" href="https://www.henrylee.com.hk/en/projects/${proj.id}.html" />\n  <link rel="alternate" hreflang="x-default" href="https://www.henrylee.com.hk/zh/projects/${proj.id}.html" />\n</head>`);
        
      fs.writeFileSync(path.join(`./dist/${lang}/projects`, `${proj.id}.html`), localizeHtml(pageHtml), 'utf-8');
      console.log(`Published dist/${lang}/projects/${proj.id}.html successfully.`);
    });
  }
  
  // Write Sitemap containing both language sets
  const sitemapXml = generateSitemap(compiledProjectLists['en'], compiledProjectLists['zh']);
  fs.writeFileSync('./dist/sitemap.xml', sitemapXml, 'utf-8');
  console.log("Published sitemap.xml successfully.");

  // Write Robots.txt
  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: https://www.henrylee.com.hk/sitemap.xml\n`;
  fs.writeFileSync('./dist/robots.txt', robotsTxt, 'utf-8');
  console.log("Published robots.txt successfully.");

  // Write Vercel compatible 301 redirect configuration
  const vercelJson = {
    "redirects": [
      { "source": "/", "destination": "/en/", "permanent": true },
      { "source": "/index.html", "destination": "/en/index.html", "permanent": true },
      { "source": "/about", "destination": "/zh/about.html", "permanent": true },
      { "source": "/about-us", "destination": "/zh/about.html", "permanent": true },
      { "source": "/portfolio", "destination": "/zh/portfolio.html", "permanent": true },
      { "source": "/portfolio.html", "destination": "/zh/portfolio.html", "permanent": true },
      { "source": "/portfolio/:slug", "destination": "/zh/projects/:slug.html", "permanent": true }
    ]
  };
  fs.writeFileSync('./dist/vercel.json', JSON.stringify(vercelJson, null, 2), 'utf-8');
  console.log("Published vercel.json successfully.");

  // Write standard Netlify/Cloudflare compatible _redirects
  const redirectsTxt = [
    "/                     /en/                      301!",
    "/index.html           /en/index.html            301!",
    "/about                /zh/about.html            301!",
    "/about-us             /zh/about.html            301!",
    "/portfolio            /zh/portfolio.html        301!",
    "/portfolio.html       /zh/portfolio.html        301!",
    "/portfolio/:slug      /zh/projects/:slug.html   301!"
  ].join("\n") + "\n";
  fs.writeFileSync('./dist/_redirects', redirectsTxt, 'utf-8');
  console.log("Published _redirects successfully.");
  
  // Write automatic root-level redirect files so that visiting "/" redirects naturally
  const makeRedirectHtml = (targetPath) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Henry Lee Design</title>
  <meta http-equiv="refresh" content="0; url=/en/${targetPath}" />
  <script>
    window.location.replace('/en/${targetPath}');
  </script>
</head>
<body>
</body>
</html>`;

  fs.writeFileSync('./dist/index.html', makeRedirectHtml('index.html'), 'utf-8');
  fs.writeFileSync('./dist/about.html', makeRedirectHtml('about.html'), 'utf-8');
  fs.writeFileSync('./dist/portfolio.html', makeRedirectHtml('portfolio.html'), 'utf-8');
  console.log("Published root-level browser redirect controllers.");
  
  console.log("Static site compile sequence finished with total perfection!");
}

// Language Injector Helper
function injectLanguageUI(html, lang) {
  // 1. Language html attribute tag
  let result = html.replace('<html lang="en">', `<html lang="${lang === 'zh' ? 'zh-HK' : 'en'}">`);

  // 2. Insert language buttons
  const switcher = `
        <div class="flex items-center gap-2 md:gap-3.5 text-[9px] md:text-[10.5px] font-mono tracking-widest ml-1 mr-1">
          <button onclick="switchLanguage('zh')" id="lang-btn-zh" class="cursor-pointer text-stone-400 hover:text-[#B59F7E] font-light focus:outline-none transition-all">ZH</button>
          <span class="text-stone-500/30">/</span>
          <button onclick="switchLanguage('en')" id="lang-btn-en" class="cursor-pointer text-stone-400 hover:text-[#B59F7E] font-light focus:outline-none transition-all">EN</button>
        </div>
  `;
  result = result.replace(/<!-- LANG_SWITCHER -->/g, switcher);

  // 4. Inject script block before </body>
  const langScript = `
  <!-- BILINGUAL NAVIGATION SCRIPT -->
  <script>
    function switchLanguage(lang) {
      const loc = window.location;
      let path = loc.pathname;
      
      if (path === '/' || path === '') {
        path = '/index.html';
      }
      
      const isZh = path.startsWith('/zh/');
      const isEn = path.startsWith('/en/');
      
      let newPath = path;
      if (lang === 'zh') {
        if (isEn) {
          newPath = path.replace(/^\\/en\\//, '/zh/');
        } else if (!isZh) {
          if (path.startsWith('/portfolio/')) {
            newPath = '/zh/projects/' + path.substring(11);
          } else {
            const trimmed = path.startsWith('/') ? path.slice(1) : path;
            newPath = '/zh/' + trimmed;
          }
        }
      } else { // lang === 'en'
        if (isZh) {
          newPath = path.replace(/^\\/zh\\//, '/en/');
        } else if (!isEn) {
          if (path.startsWith('/portfolio/')) {
            newPath = '/en/projects/' + path.substring(11);
          } else {
            const trimmed = path.startsWith('/') ? path.slice(1) : path;
            newPath = '/en/' + trimmed;
          }
        }
      }
      
      newPath = newPath.replace(/\\/+/g, '/');
      window.location.href = loc.origin + newPath + loc.search + loc.hash;
    }
    
    document.addEventListener('DOMContentLoaded', () => {
      const path = window.location.pathname;
      const isZh = path.startsWith('/zh/');
      const activeColor = 'text-[#B59F7E]';
      const activeClass = 'font-semibold';
      
      const zhBtn = document.getElementById('lang-btn-zh');
      const enBtn = document.getElementById('lang-btn-en');
      const mobZhBtn = document.getElementById('mobile-lang-btn-zh');
      const mobEnBtn = document.getElementById('mobile-lang-btn-en');
      
      if (isZh) {
        if (zhBtn) { zhBtn.classList.remove('text-stone-400'); zhBtn.classList.add(activeColor, activeClass); }
        if (mobZhBtn) { mobZhBtn.classList.remove('text-stone-400'); mobZhBtn.classList.add(activeColor, activeClass); }
      } else {
        if (enBtn) { enBtn.classList.remove('text-stone-400'); enBtn.classList.add(activeColor, activeClass); }
        if (mobEnBtn) { mobEnBtn.classList.remove('text-stone-400'); mobEnBtn.classList.add(activeColor, activeClass); }
      }
    });
  </script>
  `;
  result = result.replace('</body>', langScript + '\n</body>');

  return result;
}

// Sitemap Generator Helper
function generateSitemap(enProjects, zhProjects, baseUrl = "https://www.henrylee.com.hk") {
  let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  
  const addUrl = (path) => {
    sitemap += `  <url>\n    <loc>${baseUrl}${path}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  };
  
  // Base index redirect/home static paths
  sitemap += `  <url>\n    <loc>${baseUrl}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;
  
  // English paths
  addUrl('/en/index.html');
  addUrl('/en/portfolio.html');
  addUrl('/en/about.html');
  enProjects.forEach(p => {
    addUrl(`/en/projects/${p.id}.html`);
  });
  
  // Chinese paths
  addUrl('/zh/index.html');
  addUrl('/zh/portfolio.html');
  addUrl('/zh/about.html');
  zhProjects.forEach(p => {
    addUrl(`/zh/projects/${p.id}.html`);
  });

  sitemap += `</urlset>\n`;
  return sitemap;
}

build();