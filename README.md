# 阿昌清潔庇護工場網站

網站部署於 Cloudflare Pages，商品合作問卷使用 Pages Functions 和 Cloudflare Email Service。

- 正式站：https://a-chang.org/
- GitHub：`main`；Cloudflare Pages 專案：`a-chang-website`

## 本地開發與檢查

```sh
npm run build
npm run check
npm run dev
```

`build` 輸出 12 個固定頁面及每篇文章的獨立頁面、404、sitemap、robots 及靜態資產到 `dist/`。`check` 檢查唯一標題與摘要、canonical、JSON-LD、FAQ 內容一致性、六款產品、22 則故事、圖片尺寸與站內連結。`dev` 在 http://localhost:4173 提供預覽。

Cloudflare Pages 建置指令為 `npm run build`，輸出目錄為 `dist`。CSS、互動腳本及 OG URL 帶內容雜湊，避免改版後沿用舊資產快取。

## 網域與發布

`site-config.mjs` 預設使用 `https://a-chang.org`。Cloudflare Pages 的 main 分支固定使用正式網域，其他環境可用 `SITE_URL` 指定 HTTPS 網域。canonical、OG、Twitter、JSON-LD、robots 及 sitemap 共用同一來源。

部署後確認正式站文章可讀、分享圖可載入、Sitemap 與 robots 網域正確，另查驗舊網址 301 和不存在頁面 404。DNS、www 轉址與 Search Console 需由平台管理。

每完成一個階段，依 `AGENTS.md` 更新本文件、執行建置與相關測試，通過後立即提交並推送至 GitHub `main`。Cloudflare Pages 的 Git 整合會觸發正式部署。推送後核對遠端提交與正式站內容。

## 商品合作提報

[商品合作提報](https://a-chang.org/market/#proposal) 由 `proposal.mjs` 產生，`public/site.js` 以同源請求連接 `functions/api/proposal.js`。只有正式網域的 `/api/proposal` 啟用寄信。GET 僅回報設定是否齊備。POST 驗證表單後透過私有 Worker 呼叫 Cloudflare Email Service，固定寄到 mkhsu2002@gmail.com，回覆地址為提報人信箱。未設定時提供手動寄信，寄送失敗則保留填答供重試。網站不建立提報資料庫。

### Cloudflare 正式環境設定

1. 寄件網域為 `notify.a-chang.org`，保留主網域既有的郵件設定。收件地址須在 Cloudflare Email Service 完成驗證。
2. 私有 Worker `a-chang-proposal-mail` 以 `EMAIL` 綁定限制寄件人與收件人，不開放 workers.dev 或預覽網址。修改 Worker 後另執行 `npx wrangler deploy --config workers/wrangler.jsonc`，GitHub 的 Pages 建置只負責網站部分。
3. Pages 專案 `a-chang-website` 的 Production 使用 Service Binding `PROPOSAL_MAIL` 指向上述 Worker。網站無需存放 Cloudflare API 管理權杖。設定變更後須重新部署 Pages。
4. `npm run build` 模擬寄信，不會實際寄出。正式環境回傳 202 代表 Cloudflare 已接受郵件，收件匣狀態需另行確認。

## 階段紀錄

### 2026-12-24 公益商店問卷串接私有寄信服務

- 已確認收件人驗證狀態與寄件子網域 DNS，並綁定正式站及私有寄信 Worker。
- 建置測試涵蓋來源與欄位驗證、固定收件人、回覆地址、郵件接受和失敗備援。

### 2026-12-24 Cloudflare 原生提報寄信

- 移除外部表單服務，新增 Pages Function 和固定收件人，驗證來源、欄位、同意與防垃圾欄位。
- 已測試未設定、拒絕無效請求、送達、排隊、抑制寄送及退信。正式寄送待 Cloudflare 帳戶設定與收件驗證。


### 2026-12-24 商品合作提報問卷

- 公益商店新增單位、聯絡人、商品特色、規格售價、供貨方式、合作需求與聯繫同意欄位。現階段以填表人確認寄出為主。
- 已測試手機與桌面表單驗證、兩種郵件草稿、模擬自動送出成功與失敗。待收件信箱完成服務驗證後確認實際到信。

### 2026-12-24 公益商店企劃

- 新增 `/market/`「阿昌 × ICareU嚴選公益商店」暫名企劃，從主選單、首頁公益紙品區及頁尾進入。現階段僅介紹選品構想與合作方式，尚未開放訂購。
- `market.mjs` 管理企劃文字，`assets/market.svg` 為原創概念插畫。店名、合作名單、開幕與販售資訊確認後再更新。
- 建置通過 19 個公開頁面與 404 頁檢查，驗證 320 至 1440 像素八種視窗寬度、手機導覽、選品區跳轉與合作洽詢。

### 2026-12-24 三篇新聞授權轉載

- 保留既有文章網址，完整刊登自由時報張勳騰的房務體驗報導、彭健禮的赴日交流報導，以及聯合報范榮達的總統府採購報導。原刊時間、記者署名、圖說、供圖者及原文連結均隨文列出。
- 以五張報導原圖取代官網資料照。建置驗證全站 18 頁、404 頁及三篇報導共 13 段內文、五張圖與圖說。


### 2026-12-24 媒體紀錄與站內文章互連

- 三篇報導各有獨立頁面，媒體紀錄同時提供站內摘要和媒體原文入口。此階段的摘要與資料照已由後續的完整轉載取代。
- 建置時核對每篇來源對應的站內連結，並驗證全站 18 頁與 404 頁。

### 2026-12-24 泰安觀止房務體驗報導

- 在 `/news/taian-housekeeping/` 與 `/press/` 收錄自由時報 11 月 27 日報導，依該報官方搜尋頁核對標題、日期、摘要與原文網址。
- 建置檢查涵蓋 18 個公開頁面、404 頁、原文連結與結構化資料。

### 2026-12-24 媒體報導與原文出處

- 新增兩篇站內摘要，分別收錄自由時報 12 月 8 日赴日交流及聯合報 12 月 23 日總統府優先採購報導。自由時報標題、日期與摘要依該報官方搜尋結果核對。
- 在 `articles.json` 填入 `sourceUrl` 可引用 `press.json` 的出處、原文標題與刊登日期。站內發布日期另列。
- 建置檢查涵蓋 17 個公開頁面及 404 頁，核對兩篇文章及媒體紀錄的原文連結與結構化資料。

### 2026-12-24 媒體紀錄

- `/press/` 新增兩篇聯合報摘要及一筆自由時報原文連結。
- 日後在 `press.json` 新增來源、標題、摘要及 HTTPS 原文網址。刊載日期採 YYYY-MM-DD 或已知年份，無法查證時省略。建置時依日期由新到舊排列，無日期者置末，重複網址會中止建置。
- `npm run build` 與 `npm run check` 通過 15 頁及 404 檢查，另核對五筆報導的連結、日期排序、外連安全屬性、canonical 與原有連結。

### 2026-12-24 公益專欄與新聞看板

- 新增 `/blog/`、`/news/`、分類搜尋與四篇獨立文章，保留既有故事與媒體紀錄。
- 統一正式網域，新增逐篇分享資訊、結構化資料與 Sitemap 更新日期。
- 本機建置通過 15 個公開頁面及 404 頁檢查，已測試七種視窗寬度、導覽、分類與搜尋。

## 發布公益專欄與最新消息

在 `articles.json` 複製一筆文章，編輯後執行 `npm run build`。清單中的所有文章都會輸出，沒有排程或草稿機制。

- `section` 選 `blog` 或 `news`，`slug` 使用小寫英文、數字和連字號，組成 `/{section}/{slug}/`。發布後請保留網址。
- `title` 和 `description` 分別作為標題與摘要。`category` 為分類，`tags` 為標籤陣列。分類與搜尋選項會自動更新。
- 一般文章的 `author` 填署名機構。`published` 為本站刊登日期，改稿可另填 `updated`，均用 YYYY-MM-DD。歷史事件日期寫在標題或內文。清單依刊登日期由新到舊排列，同日依檔案順序。
- `cover` 填 assets 下的 JPEG 檔名，`alt` 描述照片。新增圖片時同步登錄 `build.mjs` 的 dimensions 原始寬高。
- 一般文章的 `body` 每節填 `["小標題", "段落文字"]`，內容為純文字。`links` 每筆填 `["連結名稱", "站內絕對路徑或 HTTPS 網址"]`。
- 授權轉載另填 `sourceUrl`，對應 `press.json` 中同標題的原文、來源、日期及時間（HH:mm）。`author` 填記者姓名，`byline` 填完整署名，`body` 依原文段落填入字串陣列。`photos` 依序填入 file、alt、caption，第一張為封面，其餘排在文末。圖說保留供圖者署名。
- `articles.mjs` 自動產生列表、內頁、延伸閱讀、BlogPosting 或 NewsArticle。文章更新日期會同步寫入 sitemap 的 lastmod。

## 內容與版型

| 檔案 | 用途 |
| --- | --- |
| `build.mjs` | 頁面內容、六款紙品、FAQ、SEO 與 schema、靜態建置 |
| `style.css` | 共用版型、桌面／平板／手機斷點 |
| `public/site.js` | 手機選單、Escape 關閉、焦點離開與視窗變化處理 |
| `stories.json` | 22 則歷史故事的照片與原始 Facebook 連結 |
| `assets/` | 既有紀實影像、商品圖與 1200 × 630 OG 分享圖 |
| `public/_redirects` | 已確認的舊網址轉址 |
| `scripts/check.mjs` | 建置後內容與連結檢查 |
| `docs/site-audit-2026-09-22.md` | 本次修改、驗證與仍待確認事項 |

首頁影片獨立置中，最大寬度 1120px、固定 16:9。公益紙品在 768px 以上每排三款，541–767px 每排兩款，540px 以下為單列左圖右文。圖片採 `contain`，保留包裝文字。一般內容頁縮小標題與留白，歷史紀實照片保留原比例，所有頁面都有主要內容跳轉與鍵盤焦點樣式。

媒體頁引用 ICAREU 嚴選「生活微公益」頁面的三支 YouTube 影片，附來源連結；未複製無法驗證的見證或當年度成果。產品價格、庫存、規格及合作方案以通路或工場回覆為準，本站不宣稱即時庫存、不建立虛構價格或評分。

## SEO / GEO / AEO 與分享

- 每頁獨立 title、description、canonical、Open Graph、Twitter Card 與語意標題。
- Organization / WebSite / WebPage（含 AboutPage、ContactPage、CollectionPage）/ BreadcrumbList；商品使用 ItemList。
- FAQ HTML 與 FAQPage 由同一份資料產生，影片日期與長度依 YouTube 實際頁面查核。
- SEO/GEO/AEO 以可讀內容、來源、明確組織與聯絡資訊、可抓取頁面與一致資料為主；不保證排名、AI 引用或 FAQ rich result。
- 一般頁面使用 1200 × 630 JPEG 分享圖，單篇文章使用各自的封面，提供尺寸、類型與替代文字。圖片有更新時內容雜湊亦會更新。
- 真正的 `404.html` 防止 Cloudflare Pages 對錯誤網址回傳首頁形成 soft 404。

## 歷史內容限制

原站「獨居長輩的故事」提供 22 個故事標題、單張影像與 Facebook 原文連結，未在站內刊載全文。目前保留每則影像與原文連結。Facebook 可能要求登入；取得工場原始文稿或授權匯出後才能補為本站文章。工場歷史人數與行動日期不代表目前成果，勿自行更新。

全站頁尾「公益資訊」提供 ESG 感謝函、生活微公益計畫，以及「聽聽網紅怎麼說」（https://www.icareushop.com.tw/page/csr_kol），皆以新分頁開啟。
