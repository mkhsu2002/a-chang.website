const to = 'mkhsu2002@gmail.com';
const origin = 'https://a-chang.org';
const fields = [
  ['brand', '單位或品牌名稱', 70],
  ['type', '單位類型', 30],
  ['contact', '聯絡人', 40],
  ['email', '電子信箱', 120],
  ['phone', '聯絡電話', 30, true],
  ['interest', '合作需求', 30],
  ['product', '商品名稱', 80],
  ['origin', '產地或製造地', 60],
  ['story', '商品特色與合作構想', 600],
  ['price', '包裝規格與建議售價', 100],
  ['supply', '供貨與配送', 120, true],
  ['link', '商品介紹或照片連結', 450, true]
];

function json(status, data = {success:false}) {
  return new Response(JSON.stringify(data), {
    status, headers: {'Content-Type':'application/json', 'Cache-Control':'no-store'}
  });
}

function format(data) {
  if (data?.consent !== 'on' || data.botcheck) return null;
  const lines = [];
  for (const [key, label, max, optional] of fields) {
    const raw = data[key] ?? '';
    if (typeof raw !== 'string' || raw.length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(raw)) return null;
    if (key !== 'story' && /[\r\n]/.test(raw)) return null;
    const value = raw.trim();
    if (!value && !optional) return null;
    if (key === 'link' && value && !/^https?:\/\/\S+$/i.test(value)) return null;
    lines.push(label + '：' + (value || '未填寫'));
  }
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+$/i.test(data.email)) return null;
  return {
    to, from:'proposal@a-chang.org', reply_to:data.email,
    subject:'【公益商店商品提報】' + data.brand + '｜' + data.product,
    text:lines.join('\n')
  };
}

export async function onRequest({request, env}) {
  const account = env.EMAIL_ACCOUNT_ID;
  const token = env.EMAIL_SEND_TOKEN;
  const enabled = new URL(request.url).origin === origin && /^[a-f0-9]{32}$/i.test(account) && !!token;
  if (request.method === 'GET') return json(200, {enabled});
  if (request.method !== 'POST') return json(405);
  if (request.headers.get('Origin') !== origin) return json(403);
  if (!enabled) return json(503);
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return json(415);
  const size = Number(request.headers.get('Content-Length'));
  if (!size || size > 16384) return json(413);
  const message = format(await request.json().catch(() => null));
  if (!message) return json(400);
  try {
    const res = await fetch('https://api.cloudflare.com/client/v4/accounts/' + account + '/email/sending/send', {
      method:'POST', redirect:'error',
      headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json'},
      body:JSON.stringify(message)
    });
    if (!res.ok) return json(502);
    const {success,result} = await res.json();
    if (!success || !result?.message_id) return json(502);
    if (result.delivered?.includes(to)) return json(200,{success:true});
    if (result.queued?.includes(to)) return json(202,{success:true,queued:true});
  } catch {
    // Do not log form contents, credentials or provider responses.
  }
  return json(502);
}
