# codexofanyed

**만지며 읽는 블로그.** Writing you can touch.

anyed의 블로그입니다. [**Motiflog**](https://github.com/AnYejun/motiflog)로 만들었어요 — 누구나 GitHub 링크 하나로 이런 블로그를 만들 수 있는 무료 키트예요.
anyed's blog, built with [**Motiflog**](https://github.com/AnYejun/motiflog), a free kit for making a blog like this from a single GitHub link.

**Live:** https://anyejun.github.io/codexofanyed
📖 **나도 만들기 / Make your own:** https://anyejun.github.io/motiflog/ko/guide/

---

[한국어](#한국어) · [English](#english)

---

## 한국어

### 특징

- **의존성 0개** — Node.js만 있으면 됩니다. `npm install`도 필요 없어요.
- **한국어 / 영어** — 글마다 `ko.html`, `en.html`. 오른쪽 위 메뉴로 언어 전환, 첫 방문 시 브라우저 언어로 자동 이동.
- **인터랙티브 삽화** — `<figure data-illus="이름">` 한 줄로 글 속에 작은 프로그램을 넣습니다.
- **다크 / 라이트 테마**, 필름 그레인 히어로, 커서에 반응하는 점 필드.
- **GitHub Pages 무료 배포** — `main`에 push하면 자동 배포.

### 빠르게 시작하기

```bash
git clone https://github.com/AnYejun/codexofanyed.git my-blog
cd my-blog
npm run dev        # → http://localhost:4321
```

`npm run dev`는 `dist/`로 빌드한 뒤 로컬 서버를 띄웁니다. 파일을 고친 뒤에는 다시 실행하세요.

### 폴더 구조

```
site.config.json        블로그 이름, 주소, 메뉴·문구 번역
content/
  posts/<slug>/
    meta.json           날짜, 종류, 제목, 요약, 썸네일
    ko.html             한국어 본문
    en.html             영어 본문
  pages/about/          소개 페이지 (ko.html, en.html)
static/assets/
  style.css             디자인 (색은 맨 위 CSS 변수에서)
  illus.js              인터랙티브 삽화들
  site.js               테마·언어 전환, 삽화 연결
build.mjs               빌드 스크립트 → dist/
```

### 새 글 쓰기

1. `content/posts/` 아래에 폴더를 만듭니다. 폴더 이름이 URL이 됩니다 (`/ko/blog/my-post/`).
2. `meta.json`을 씁니다.

```json
{
  "date": "2026-12-10",
  "kind": "note",
  "thumb": "curve",
  "ko": { "title": "제목", "lede": "한 줄 요약", "tag": "썸네일 위 작은 글씨" },
  "en": { "title": "Title", "lede": "One-line summary", "tag": "Label" }
}
```

| 필드 | 설명 |
|---|---|
| `date` | `YYYY-MM-DD`. 최신순으로 정렬됩니다. |
| `kind` | `letter` 편지 · `note` 노트 · `tech` 기술 노트 · `essay` 에세이 (이름은 `site.config.json`에서 바꿀 수 있어요) |
| `thumb` | 카드 썸네일: `mark` (주황 로고) · `prompt` (입력창 + 블록, `thumbText` 사용) · `curve` (베지어) · `graph` (N:1 그래프) |
| `draft` | `true`면 빌드에서 빠집니다. |

3. `ko.html`, `en.html`에 본문을 HTML로 씁니다. 한쪽 언어 파일이 없으면 그 언어에서는 글이 보이지 않아요.

본문에서 쓸 수 있는 것: `<h2>`, `<p>`, `<ul>`, `<blockquote>`, `<table>`, `<code>`, `<p class="math">`(수식 강조), `<p class="note">`(작은 주석), `<p class="sign">`(서명, 오른쪽 정렬).

### 인터랙티브 삽화 넣기

본문에 이 한 줄이면 됩니다.

```html
<figure class="illus" data-illus="tokens">
  <figcaption>블록 위에 커서를 올려보세요.</figcaption>
</figure>
```

기본으로 들어 있는 삽화:

| 이름 | 내용 |
|---|---|
| `codex` | 드래그해서 넘기는 책 |
| `tokens` | 문장을 토큰 블록으로 나누고 어텐션 곡선을 그림 |
| `line` | 점을 끌 수 있는 베지어 곡선 + 드 카스텔조 작도 |
| `topology` | 1:1 · 1:N · N:1 · N:1+AI 관계 그래프 |
| `leverage` | V = C × L × Q 슬라이더 모형 |

#### 나만의 삽화 만들기

`static/assets/illus.js`에 함수를 하나 추가하고, 맨 아래 `illustrations`에 등록합니다.

```js
function pulse(fig, lang) {
  // stage()가 캡션 위에 둥근 카드 영역을 만들어 줍니다. 두 번째 인자는 왼쪽 위 배지 글씨.
  const st = stage(fig, lang === 'ko' ? '눌러보세요' : 'tap me');
  const svg = svgEl('svg', { viewBox: '0 0 640 300' }, st);
  const c = svgEl('circle', { cx: 320, cy: 150, r: 40, fill: 'var(--accent)' }, svg);
  svg.addEventListener('click', () => c.setAttribute('r', 40 + Math.random() * 80));
}

export const illustrations = { field, codex, tokens, line, topology, leverage, pulse };
```

그다음 글에서 `<figure class="illus" data-illus="pulse">`. 끝입니다.

도움 함수: `stage(fig, badge)`, `svgEl(tag, attrs, parent)`, `onVisible(el, cb)` (화면에 보일 때만 애니메이션 돌리기). 색은 `var(--accent)`, `var(--fg)` 같은 CSS 변수를 쓰면 다크/라이트 테마를 자동으로 따라갑니다.

### 내 블로그로 바꾸기

1. `site.config.json`에서 `name`, `author`, `url`, `github`, 그리고 각 언어의 `heroTitle`, `heroSub` 등 문구를 바꿉니다.
2. `static/assets/style.css` 맨 위 `:root`에서 색을 바꿉니다 (`--accent`가 주황색).
3. 로고는 `build.mjs`와 `illus.js`의 `MARK` SVG, 그리고 `static/assets/favicon.svg`.
4. 예시 글들은 `content/posts/`에서 지우면 됩니다.

언어를 추가하려면 `site.config.json`의 `langs`에 새 언어(예: `"ja"`)를 넣고, 글마다 `ja.html`과 `meta.json`의 `"ja"` 항목을 추가하세요.

### 배포 (GitHub Pages, 무료)

1. 이 저장소를 fork하거나 새 저장소로 push합니다.
2. 저장소 **Settings → Pages → Source**를 **GitHub Actions**로 설정합니다.
3. `main`에 push하면 `.github/workflows/pages.yml`이 빌드하고 배포합니다.
   주소는 `https://<아이디>.github.io/<저장소>/`.

하위 경로(`/<저장소>`)는 워크플로가 자동으로 처리합니다. 직접 빌드할 때는 `BASE=/저장소이름 node build.mjs`.
커스텀 도메인을 쓰려면 Pages 설정에서 도메인을 넣으면 됩니다 (그때는 BASE가 자동으로 빈 값이 됩니다).

`dist/`는 그냥 정적 파일이라 Netlify, Vercel, Cloudflare Pages, Fly.io 등 어디에 올려도 됩니다.

---

## English

### Features

- **Zero dependencies** — just Node.js 18+. No `npm install`.
- **Korean / English** — each post has `ko.html` and `en.html`. Switch from the top-right menu; first visits are redirected by browser language.
- **Interactive illustrations** — drop a small program into a post with one `<figure data-illus="name">`.
- **Dark / light themes**, a film-grain hero and a dot field that reacts to your cursor.
- **Free hosting on GitHub Pages** — push to `main` and it deploys.

### Quick start

```bash
git clone https://github.com/AnYejun/codexofanyed.git my-blog
cd my-blog
npm run dev        # → http://localhost:4321
```

`npm run dev` builds into `dist/` and starts a local server. Re-run it after editing.

### Writing a post

1. Create a folder under `content/posts/`. Its name becomes the URL (`/en/blog/my-post/`).
2. Add `meta.json`:

```json
{
  "date": "2026-12-10",
  "kind": "note",
  "thumb": "curve",
  "ko": { "title": "제목", "lede": "한 줄 요약", "tag": "라벨" },
  "en": { "title": "Title", "lede": "One-line summary", "tag": "Label" }
}
```

- `kind`: `letter`, `note`, `tech`, `essay` (labels live in `site.config.json`)
- `thumb`: `mark`, `prompt` (uses `thumbText`), `curve`, `graph`
- `draft: true` leaves the post out of the build.

3. Write the body as HTML in `ko.html` and `en.html`. If a language file is missing, the post is hidden in that language.

Available in the body: `<h2>`, `<p>`, `<ul>`, `<blockquote>`, `<table>`, `<code>`, `<p class="math">`, `<p class="note">`, `<p class="sign">`.

### Adding an interactive illustration

```html
<figure class="illus" data-illus="tokens">
  <figcaption>Hover over the blocks.</figcaption>
</figure>
```

Built in: `codex` (a flippable book), `tokens` (tokens + attention arcs), `line` (draggable Bézier with de Casteljau), `topology` (1:1 · 1:N · N:1 · N:1+AI graphs), `leverage` (a V = C × L × Q slider model).

To make your own, add a function `(figure, lang) => void` to `static/assets/illus.js` and register it in the `illustrations` export at the bottom (see the Korean section above for a full example). Helpers: `stage(fig, badge)`, `svgEl(tag, attrs, parent)`, `onVisible(el, cb)`. Use CSS variables like `var(--accent)` so it follows the theme.

### Make it yours

Edit `site.config.json` (name, URLs, all UI copy per language), colours at the top of `static/assets/style.css`, the `MARK` SVG logo in `build.mjs` / `illus.js` and `static/assets/favicon.svg`, then delete the sample posts. Add a language by adding a key under `langs` plus a matching `<lang>.html` and meta entry per post.

### Deploying (GitHub Pages, free)

1. Fork or push to your own repository.
2. **Settings → Pages → Source → GitHub Actions**.
3. Push to `main`. The workflow builds with the right base path and deploys to `https://<user>.github.io/<repo>/`.

Building by hand for a sub-path: `BASE=/repo-name node build.mjs`. `dist/` is plain static files, so any static host works.

---

MIT © anyed
