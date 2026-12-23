const recipient = 'mkhsu2002@gmail.com';

export function proposalForm() {
  // Web3Forms issues public form identifiers. Never put mailbox credentials here.
  const key = process.env.WEB3FORMS_ACCESS_KEY?.trim() || '';
  if (key && !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(key)) {
    throw new Error('Expected a public Web3Forms form access key');
  }
  return `<section id="proposal" class="section proposal" aria-labelledby="proposal-heading">
    <span class="kicker">公益商店　／　合作問卷</span>
    <h2 id="proposal-heading">商品合作提報</h2>
    <p>歡迎庇護工場、農漁會、小農與品牌夥伴推薦商品。請先介紹一款代表商品，讓我們了解它的特色與供貨方式。</p>
    <p>除標示「選填」外皆為必填。資料僅供評估合作與聯繫使用，請勿填寫身分證字號或銀行資料。</p>
    <noscript>請啟用 JavaScript 填寫問卷，或直接來信 <a class="underlink" href="mailto:${recipient}">${recipient}</a>。</noscript>
    <form hidden method="post" data-key="${key}" data-recipient="${recipient}">
      <fieldset><legend>01　提報單位</legend>
        <div class="proposal-grid">
          <label>單位或品牌名稱<input name="brand" autocomplete="organization" maxlength="70" required></label>
          <label>單位類型<select name="type" required><option value="">請選擇</option>${['庇護工場','公益團體','農會','漁會','小農／生產者','品牌／經銷商','其他'].map(v=>`<option>${v}</option>`).join('')}</select></label>
          <label>聯絡人<input name="contact" autocomplete="name" maxlength="40" required></label>
          <label>電子信箱<input type="email" name="email" autocomplete="email" maxlength="120" required></label>
          <label>聯絡電話（選填）<input type="tel" name="phone" autocomplete="tel" maxlength="30"></label>
          <label>合作需求<select name="interest" required><option value="">請選擇</option>${['商店上架','通路代理','企業採購／禮盒','團購／預購','其他合作'].map(v=>`<option>${v}</option>`).join('')}</select></label>
        </div>
      </fieldset>
      <fieldset><legend>02　商品與供貨</legend>
        <div class="proposal-grid">
          <label>商品名稱<input name="product" maxlength="80" required></label>
          <label>產地或製造地<input name="origin" maxlength="60" placeholder="例如：苗栗縣公館鄉" required></label>
          <label class="wide">商品特色與合作構想<textarea name="story" rows="4" maxlength="600" placeholder="請介紹原料、製作過程、參與的夥伴，或希望如何合作。" required></textarea></label>
          <label>包裝規格與建議售價<input name="price" maxlength="100" placeholder="例如：每包 300 克，售價 180 元" required></label>
          <label>供貨與配送（選填）<input name="supply" maxlength="120" placeholder="產季、每月可供數量、常溫或冷藏"></label>
          <label class="wide">商品介紹或照片連結（選填）<input type="url" name="link" pattern="https?://.+" placeholder="https://" maxlength="450"></label>
        </div>
      </fieldset>
      <input type="checkbox" name="botcheck" hidden tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="permission"><input type="checkbox" name="consent" required>我同意${key ? '透過 Web3Forms 傳送上述資料，並由' : ''}公益商店籌備團隊使用上述資料評估合作並與我聯絡。</label>
      <p>${key ? '送出後將由系統轉寄至合作信箱。' : '下一步會整理好提報內容。請開啟信箱，確認後按「寄出」才算完成。'}</p>
      <button class="button primary" type="submit">${key ? '送出商品提報' : '確認提報內容'} →</button>
      <p role="status" tabindex="-1"></p>
      <div class="draft" hidden>
        <p>收件人　<strong>${recipient}</strong></p>
        <label>提報內容<textarea readonly rows="10"></textarea></label>
        <div class="actions"><a class="button primary" data-mail>開啟信箱寄出 ↗</a>
        <a class="button outline" data-gmail target="_blank" rel="noopener noreferrer">使用 Gmail ↗</a>
        <button type="button" class="button text">複製提報內容</button></div>
        <p>若信箱未開啟或內容遭截斷，請複製完整內容，另開新信寄到上述信箱。</p>
      </div>
    </form>
  </section>`;
}
