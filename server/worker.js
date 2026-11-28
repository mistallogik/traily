export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return api(request,env);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed',{status:405});
    if (Object.hasOwn(binary,url.pathname)) {
      const extension=url.pathname.split('.').at(-1);
      const type={woff2:'font/woff2',woff:'font/woff',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml'}[extension];
      const bytes=Uint8Array.from(atob(binary[url.pathname]), character=>character.charCodeAt(0));
      return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=86400'}});
    }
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
