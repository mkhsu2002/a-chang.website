import assert from 'node:assert/strict';
import {onRequest} from '../functions/api/proposal.js';

const origin = 'https://a-chang.org';
const env = {EMAIL_ACCOUNT_ID:'a'.repeat(32), EMAIL_SEND_TOKEN:'unit-test'};
const form = {
  consent:'on', brand:'測試工場', type:'庇護工場', contact:'測試', email:'test@example.com',
  interest:'商店上架', product:'茶葉 & 米', origin:'苗栗', story:'產地\n合作', price:'120 元'
};
const recipient = 'mkhsu2002@gmail.com';
function run(method, fields={}, config=env, sender=origin) {
  const body = method === 'POST' ? JSON.stringify({...form,...fields}) : undefined;
  const headers = {Origin:sender,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body || ''))};
  return onRequest({request:new Request(origin+'/api/proposal',{method,headers,body}),env:config});
}
let result;
let calls = 0;
globalThis.fetch = async (url,options) => {
  calls++;
  assert.equal(url, 'https://api.cloudflare.com/client/v4/accounts/'+env.EMAIL_ACCOUNT_ID+'/email/sending/send');
  assert.equal(options.headers.Authorization,'Bearer unit-test');
  const mail = JSON.parse(options.body);
  assert.equal(mail.to,recipient);
  assert.equal(mail.reply_to,form.email);
  assert.equal(mail.from,'proposal@a-chang.org');
  assert(mail.text.includes(form.product) && mail.text.includes(form.story));
  return Response.json({success:true,result:{message_id:'test',...result}});
};
assert.deepEqual(await (await run('GET',{},{})).json(),{enabled:false});
assert.deepEqual(await (await run('GET')).json(),{enabled:true});
assert.equal((await run('POST',{},{})).status,503);
assert.equal((await run('POST',{},env,'https://example.com')).status,403);
for (const fields of [{email:'a@b\r\nCc:x@y'}, {brand:' '}, {product:'a\nb'}, {story:'x'.repeat(601)}, {botcheck:'on'}, {consent:''}, {link:'file:///'}]) {
  assert.equal((await run('POST',fields)).status,400);
}
assert.equal(calls,0);
for (const [state,status] of [['delivered',200],['queued',202],['suppressed_recipients',502],['permanent_bounces',502]]) {
  result = {[state]:[recipient]};
  const response = await run('POST',{to:'ignored@example.com'});
  assert.equal(response.status,status);
  assert.equal((await response.json()).success,status<300);
}
assert.equal(calls,4);
console.log('Validated proposal routing and simulated Cloudflare delivery outcomes.');
