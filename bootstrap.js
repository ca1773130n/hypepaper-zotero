// One section in Zotero's item pane, shown only for items with an arXiv number.
/* global Zotero, Services */
const ALLOWED = 'extensions.hypepaper.allowed';
const TEXT = {
  en: {
    read: 'Read the full analysis', code: 'Code', stars: 'stars',
    ask: 'To show a summary and code here, HypePaper receives the arXiv number of each paper you select. Nothing else in your library is sent.',
    allow: 'Turn on',
    none: 'HypePaper does not have this paper yet.',
    busy: 'HypePaper did not answer. Select the paper again in a little while.',
  },
  ko: {
    read: '전체 분석 읽기', code: '코드', stars: '스타',
    ask: '여기에 요약과 코드를 보여 드리려면, 선택한 논문의 arXiv 번호와 Zotero 언어를 HypePaper가 받아야 해요. 라이브러리의 다른 내용은 보내지 않아요.',
    allow: '켜기',
    none: '이 논문은 아직 HypePaper에 없어요.',
    busy: 'HypePaper에서 답을 받지 못했어요. 잠시 뒤 논문을 다시 선택해 주세요.',
  },
  ja: {
    read: '分析の全文を読む', code: 'コード', stars: 'スター',
    ask: 'ここに要約とコードを表示するため、選択した論文の arXiv 番号と Zotero の表示言語を HypePaper に送信します。ライブラリのほかの内容は送信しません。',
    allow: '有効にする',
    none: 'この論文はまだ HypePaper にありません。',
    busy: 'HypePaper から応答がありませんでした。しばらくしてから論文を選び直してください。',
  },
  zh: {
    read: '阅读完整分析', code: '代码', stars: '星标',
    ask: '要在这里显示摘要和代码，HypePaper 需要接收你选中的论文的 arXiv 编号和 Zotero 的界面语言。不会发送文献库中的其他内容。',
    allow: '开启',
    none: 'HypePaper 暂未收录这篇论文。',
    busy: 'HypePaper 暂时没有响应，请稍后重新选中这篇论文。',
  },
};
// How to tell that a text is already written in the reader's language.
const SCRIPT = { ko: /[가-힣]/, ja: /[ぁ-んァ-ヶ]/, 'zh-Hans': /[一-鿿]/ };
const cache = new Map();
let paneID;

// The language code HypePaper uses for Zotero's language. Traditional Chinese readers get the simplified text.
function language() {
  const lang = Zotero.locale.slice(0, 2);
  return lang === 'zh' ? 'zh-Hans' : lang;
}

// The one-sentence summary is mostly English. When the analysis is translated, the start of its first paragraph is shown instead.
function summary(paper, code) {
  const short = paper.quick_summary ?? '';
  if (!SCRIPT[code] || SCRIPT[code].test(short) || paper.analysis_language !== code) return short;
  const first = (paper.analysis_preview ?? '').split(/\n\s*\n/).map((p) => p.trim())
    // Skip headings, lists, tables, figures and their captions.
    .find((p) => p && !/^(#|[-*+|>]\s|\d+[.)]\s|\||!\[|<!--|\*[^*])/.test(p)) ?? '';
  const text = first.replace(/[*`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s*\n\s*/g, ' ');
  // Whole sentences only, before any formula and within 400 characters.
  return text.split('$')[0].slice(0, 400).match(/^.*(?:[。！？]|[.!?](?=\s|$))/)?.[0] ?? short;
}

function arxivId(item) {
  if (!item?.isRegularItem()) return null;
  const fields = ['archiveID', 'DOI', 'url', 'extra'].map((f) => item.getField(f)).join('\n');
  return fields.match(/arxiv(?:\.org\/(?:abs|pdf|html)\/|[.:]\s*)(\d{4}\.\d{4,5})(?!\d)/i)?.[1] ?? null;
}

async function lookup(id) {
  if (cache.has(id)) return cache.get(id);
  // Only the arXiv number and, for a translated summary, the language are sent: no cookies, no title, no identifier.
  const code = language();
  const query = SCRIPT[code] ? `?language=${code}` : '';
  const r = await Zotero.HTTP.request('GET', `https://api.hypepaper.app/api/v1/papers/public/${id}${query}`, {
    responseType: 'json', successCodes: [200, 404], timeout: 20000, errorDelayMax: 0,
  });
  const paper = r.status === 200 ? r.response : null;
  cache.set(id, paper);
  return paper;
}

function draw(body, paper, t) {
  const doc = body.ownerDocument;
  const add = (tag, text, style = '') => {
    const node = doc.createElementNS('http://www.w3.org/1999/xhtml', tag);
    node.style.cssText = style;
    node.textContent = text;
    body.append(node);
    return node;
  };
  const link = (url, text, style = '') => {
    const a = add('a', text, `display:block;margin:0 0 .4em;cursor:pointer;color:var(--accent-blue);${style}`);
    a.href = url;
    a.addEventListener('click', (e) => { e.preventDefault(); Zotero.launchURL(url); });
  };
  const code = language();
  const text = summary(paper, code);
  if (text) add('p', text, 'margin:0 0 .6em;line-height:1.45;user-select:text');
  if (paper.analysis_languages?.length) {
    // The analysis in the reader's language when it exists, else in English (which has no language in its address).
    const path = code !== 'en' && paper.analysis_languages.includes(code) ? `/${code}` : '';
    link(`https://hypepaper.app/analyses/${encodeURIComponent(paper.id)}${path}?utm_source=zotero&utm_medium=plugin&utm_campaign=zotero-plugin`,
      t.read, 'font-weight:600');
  }
  if (paper.github_stars > 0 && /^https:\/\/github\.com\//.test(paper.github_url ?? '')) {
    link(paper.github_url, `${t.code} · ${paper.github_stars.toLocaleString()} ${t.stars}`);
  }
}

async function render({ body, item, setSectionSummary }) {
  const id = arxivId(item);
  body.dataset.paper = id ?? '';
  body.replaceChildren();
  setSectionSummary('');
  if (!id) return;
  const t = TEXT[Zotero.locale.slice(0, 2)] ?? TEXT.en;
  if (!Zotero.Prefs.get(ALLOWED, true)) {
    const doc = body.ownerDocument;
    const p = doc.createElementNS('http://www.w3.org/1999/xhtml', 'p');
    p.textContent = t.ask;
    p.style.cssText = 'margin:0 0 .6em;line-height:1.45';
    const button = doc.createElementNS('http://www.w3.org/1999/xhtml', 'button');
    button.textContent = t.allow;
    button.addEventListener('click', () => {
      Zotero.Prefs.set(ALLOWED, true, true);
      render({ body, item, setSectionSummary }).catch(Zotero.logError);
    });
    body.append(p, button);
    return;
  }
  let paper;
  let missing = t.none;
  try {
    paper = await lookup(id);
  } catch (e) {
    // A refused or failed call (rate limit, no network) is not cached, so selecting the paper again retries it.
    Zotero.logError(e);
    missing = t.busy;
  }
  // Another paper may have been selected while this one was loading.
  if (body.dataset.paper !== id) return;
  body.replaceChildren();
  draw(body, paper ?? { quick_summary: missing }, t);
}

function onMainWindowLoad({ window }) {
  window.MozXULElement.insertFTLIfNeeded('hypepaper.ftl');
}

function onMainWindowUnload({ window }) {
  window.document.querySelector('[href="hypepaper.ftl"]')?.remove();
}

function startup({ id, rootURI }) {
  for (const window of Zotero.getMainWindows()) onMainWindowLoad({ window });
  const icon = `${rootURI}icons/icon16.svg`;
  paneID = Zotero.ItemPaneManager.registerSection({
    paneID: 'hypepaper',
    pluginID: id,
    header: { l10nID: 'hypepaper-header', icon },
    sidenav: { l10nID: 'hypepaper-sidenav', icon: `${rootURI}icons/icon20.svg` },
    onItemChange: ({ item, setEnabled }) => setEnabled(!!arxivId(item)),
    onRender: () => {},
    onAsyncRender: (props) => render(props).catch(Zotero.logError),
  });
}

function shutdown() {
  if (paneID) Zotero.ItemPaneManager.unregisterSection(paneID);
  for (const window of Zotero.getMainWindows()) onMainWindowUnload({ window });
}

function install() {}
function uninstall() {}
