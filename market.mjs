import {proposalForm} from './proposal.mjs';
export function marketPage(cta) {
  return {
    title: '阿昌 × ICareU嚴選公益商店｜概念商店企劃｜阿昌清潔庇護工場',
    desc: '阿昌與 ICareU 規劃中的公益商店，從庇護工場的日用品到農會、漁會與小農的在地好物，邀請生產者與企業一起討論選品、通路合作和團體採購。',
    body: `<div class="market">
      <section class="section market-intro">
        <div>
          <span class="kicker">概念商店企劃　／　籌備中・店名暫定</span>
          <h1>阿昌 × ICareU<br><em>嚴選公益商店</em></h1>
          <p>一包工場夥伴親手包裝的紙巾、一袋農會的米、一罐小農的果醬。我們想把這些日常會用完、也願意再買的好物，放進同一個購物籃。</p>
          <div class="actions"><a class="button primary" href="#proposal">商品合作提報 ↓</a><a class="button text" href="#selection">看選品構想 ↓</a></div>
        </div>
        <img src="/assets/market.svg" width="640" height="540" loading="eager" fetchpriority="high" alt="購物袋旁放著工場紙巾、稻穗、柑橘與鮮魚的概念插畫">
      </section>
      <section class="market-selection" id="selection">
        <div class="section">
          <span class="kicker">選品構想</span>
          <h2>買一件好物，認識做它的人。</h2>
          <p>我們希望每一張商品卡都能說清楚，東西來自哪裡、誰參與製作，以及這筆訂單能帶來什麼工作。以下是規劃中的選品方向。</p>
          <div class="three-grid">
            <div><span>01　日常用品</span><h3>庇護工場</h3><p>從阿昌熟悉的衛生紙、擦手紙開始，邀請各地庇護工場帶來烘焙點心與手作好物，介紹夥伴在製作、分裝和出貨時負責的工作。</p></div>
            <div><span>02　地方風味</span><h3>農會與漁會</h3><p>從一碗產地米飯到配粥的魚鬆，想跟著各地農漁會認識家鄉的味道。選品時也會關心原料產地、加工方式和保存條件。</p></div>
            <div><span>03　當季收成</span><h3>在地小農</h3><p>柑橘有產季，果醬和果乾則能把風味留得更久。我們希望配合小農的收成與批次安排預購，讓顧客知道何時採收、何時能收到。</p></div>
          </div>
        </div>
      </section>
      <section class="section market-plan">
        <div><span class="kicker">通路規劃</span><h2>讓好商品有機會<br>成為固定採購。</h2>
        <p>例如，辦公室每月補充擦手紙時，也可以一起訂購茶水間的在地茶葉與點心。穩定的回購，讓工場更容易安排工作，也讓生產者提早準備下一批貨。</p></div>
        <dl>
          <dt>嚴選品牌</dt><dd>從試用、試吃到核對標示，和生產者確認品質、供應量與合理售價，再把每件商品的特色介紹給顧客。</dd>
          <dt>通路代理</dt><dd>依品牌需求洽談代理與供貨方式，協助整理小量試購、企業定期採購與節慶禮盒的提案。</dd>
          <dt>電子商務</dt><dd>規劃線上選購與團體訂單服務，依商品特性標示到貨時間、運送溫層與配送範圍。</dd>
        </dl>
      </section>
      ${proposalForm()}
      <section class="section contact-strip"><div><span class="kicker">合作洽詢</span><h2>你想推薦好物，或為團隊採購？</h2>
        <p>歡迎帶著商品介紹、供貨規格，或採購數量與預計交期來聊聊。<br>公益商店尚未開放訂購，開幕時間與正式品項將於<a class="underlink" href="/news/">最新消息</a>公布。</p>
      </div>${cta('聯絡阿昌','/contact/')}</section>
    </div>`
  };
}
