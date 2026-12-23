// Private service binding only. The public Pages function validates the form.
export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response(null, {status:405});
    const {subject, text, replyTo} = await request.json();
    if (!subject || !text || !replyTo || /[\r\n]/.test(subject + replyTo)) {
      return new Response(null, {status:400});
    }
    try {
      const receipt = await env.EMAIL.send({
        to:'mkhsu2002@gmail.com', from:'proposal@notify.a-chang.org',
        subject, text, replyTo
      });
      if (receipt.messageId) return new Response(null, {status:202});
    } catch (error) {
      console.error('Proposal delivery failed', error.code || 'unknown');
    }
    return new Response(null, {status:502});
  }
};
