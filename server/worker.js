export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return api(request,env);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed',{status:405});
    const type={'/':'text/html','/app.css':'text/css','/app.js':'text/javascript'}[url.pathname];
    if(!type) return new Response('Not found',{status:404});
    return new Response(request.method==='HEAD'?null:files[url.pathname],{headers:{
      'Content-Type':type+'; charset=utf-8',
      'Cache-Control':url.pathname==='/'?'no-store':'no-cache',
      'X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'",
      'Referrer-Policy':'same-origin'
    }});
  }
};
