// Hayati Kollaha Lillah — TikTok publishing workspace
// OAuth (Login Kit) + Content Posting API (Direct Post, FILE_UPLOAD)

const AUTH_URL = "https://www.tiktok.com/v2/auth/authorize/";
const TOKEN_URL = "https://open.tiktokapis.com/v2/oauth/token/";
const API = "https://open.tiktokapis.com/v2";
const PROD_CLIENT_KEY = "awzz0wfvllj9m9pm";
const SANDBOX_CLIENT_KEY_FALLBACK = "sbaw2j5zvrelkpos46";
const REDIRECT_URI = "https://hayati-publish-git.nassef2011.workers.dev/callback";

function normMode(v) {
  return v === "sandbox" ? "sandbox" : "production";
}

async function creds(env, mode) {
  const sb = normMode(mode) === "sandbox";
  let key = null, secret = null;
  if (sb) {
    key = env.TT_SANDBOX_CLIENT_KEY || null;
    if (!key && env.CONFIG) key = await env.CONFIG.get("sandbox_client_key");
    if (!key) key = SANDBOX_CLIENT_KEY_FALLBACK;
    secret = env.TT_SANDBOX_CLIENT_SECRET || null;
    if (!secret && env.CONFIG) secret = await env.CONFIG.get("sandbox_client_secret");
  } else {
    key = PROD_CLIENT_KEY;
    secret = env.TT_CLIENT_SECRET || null;
    if (!secret && env.CONFIG) secret = await env.CONFIG.get("client_secret");
  }
  return {client_key: key, client_secret: secret || null, mode: sb ? "sandbox" : "production"};
}

function b64e(s) {
  return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64d(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return decodeURIComponent(escape(atob(s)));
}
function getCookie(req, name) {
  const c = req.headers.get("Cookie") || "";
  const m = c.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? m[1] : null;
}
function sessionFromCookie(req) {
  const raw = getCookie(req, "tt_session");
  if (!raw) return null;
  try { return JSON.parse(b64d(raw)); } catch (e) { return null; }
}
async function session(req, env, url) {
  const fromCookie = sessionFromCookie(req);
  const sid = url && url.searchParams.get("s");
  if (sid && env.CONFIG) {
    const raw = await env.CONFIG.get("session:" + sid);
    if (raw) { try { return JSON.parse(raw); } catch (e) {} }
  }
  if (!fromCookie && env.CONFIG) {
    const cur = await env.CONFIG.get("current_session");
    if (cur) { try { return JSON.parse(cur); } catch (e) {} }
  }
  return fromCookie;
}
function setSessionCookie(data) {
  const v = b64e(JSON.stringify(data));
  return "tt_session=" + v + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000";
}
function page(title, body, env) {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="icon" href="https://hayati-kollaha.github.io/hayati-site/icon.svg">
<style>
:root{--navy:#0b1c33;--gold:#c9a44c;--cream:#f8f5ee;--muted:#5d6a7c}
*{box-sizing:border-box}
body{margin:0;background:var(--cream);color:#1c2431;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;line-height:1.6}
header{background:var(--navy);color:#fff;padding:14px 20px;border-bottom:3px solid var(--gold)}
header a{color:#fff;text-decoration:none;font-weight:700}
header span{color:#e3c887;font-size:13px;display:block}
main{max-width:640px;margin:0 auto;padding:28px 20px 60px}
.card{background:#fff;border:1px solid #e3ddd0;border-radius:12px;padding:22px;margin-bottom:18px}
h1{font-size:23px;margin:0 0 6px;color:var(--navy)}
h2{font-size:17px;margin:22px 0 8px;color:var(--navy)}
p{color:var(--muted);margin:0 0 12px}
label{display:block;font-size:14px;color:#33415c;margin:14px 0 6px;font-weight:600}
input[type=text],textarea,select{width:100%;padding:10px 12px;border:1px solid #cfc7b6;border-radius:8px;font:inherit;background:#fff}
textarea{min-height:76px}
.btn{display:inline-block;background:var(--navy);color:#fff;border:0;border-radius:8px;padding:12px 22px;font-size:16px;font-weight:600;cursor:pointer;text-decoration:none;margin-top:16px}
.btn.gold{background:var(--gold);color:#20180a}
.btn[disabled]{opacity:.5;cursor:not-allowed}
.chk{display:flex;gap:8px;align-items:flex-start;font-size:14.5px;color:#33415c;margin:10px 0}
.chk input{margin-top:3px}
.note{font-size:13px;color:var(--muted);margin-top:8px}
.err{color:#a33;font-size:14px;margin-top:10px}
.pill{display:inline-block;background:#eef3f9;color:#274b7a;border-radius:20px;padding:3px 12px;font-size:13px}
video{width:100%;border-radius:10px;margin-top:12px;background:#000}
.foot{font-size:12.5px;color:var(--muted);margin-top:26px}
.foot a{color:var(--navy)}
</style></head><body>
<header><a href="/">Hayati Kollaha Lillah <span>TikTok publishing workspace</span></a></header>
<main>${body}
<div class="foot">This tool publishes only to the TikTok account its owner connects. <a href="https://hayati-kollaha.github.io/hayati-site/privacy.html">Privacy Policy</a> · <a href="https://hayati-kollaha.github.io/hayati-site/terms.html">Terms of Service</a></div>
</main></body></html>`;
  return new Response(html, {headers: {"content-type": "text/html; charset=utf-8"}});
}

function landing(env) {
  return page("Hayati publishing workspace", `
<div class="card">
<h1>Publish to our TikTok account</h1>
<p>This workspace lets the editors of the Hayati Kollaha Lillah channel prepare a vertical short video and publish it to the channel's own TikTok account, choosing the caption, privacy level and interaction settings for every post.</p>
<a class="btn gold" href="/auth">Connect TikTok</a>
<div class="note">You will be asked to authorise the app for your own account. Nothing is posted until you review the post on the next screen and press Publish.</div>
<div class="note">Sandbox demo: <a href="/auth?env=sandbox">connect in sandbox mode</a> (only the target accounts added to the sandbox can authorise).</div>
</div>`, env);
}

async function authRedirect(url, env) {
  const mode = normMode(url.searchParams.get("env"));
  const c = await creds(env, mode);
  const state = crypto.randomUUID();
  const u = new URL(AUTH_URL);
  u.searchParams.set("client_key", c.client_key);
  u.searchParams.set("scope", "user.info.basic,video.upload,video.publish");
  u.searchParams.set("response_type", "code");
  u.searchParams.set("redirect_uri", REDIRECT_URI);
  u.searchParams.set("state", state);
  const headers = new Headers({location: u.toString()});
  headers.append("set-cookie", "tt_state=" + state + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600");
  headers.append("set-cookie", "tt_mode=" + c.mode + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600");
  return new Response(null, {status: 302, headers});
}

async function callback(url, req, env) {
  const code = url.searchParams.get("code");
  const err = url.searchParams.get("error");
  if (err) return page("Authorisation failed", `<div class="card"><h1>Authorisation was not completed</h1><p>${err}</p><a class="btn" href="/">Try again</a></div>`, env);
  if (!code) return page("Missing code", `<div class="card"><h1>No authorisation code returned</h1><a class="btn" href="/">Try again</a></div>`, env);

  const mode = normMode(getCookie(req, "tt_mode") || url.searchParams.get("env"));
  const c = await creds(env, mode);
  if (!c.client_secret) return page("Not configured", `<div class="card"><h1>App is not configured</h1><p>The client secret is missing.</p></div>`, env);
  const body = new URLSearchParams({
    client_key: c.client_key,
    client_secret: c.client_secret,
    code: code,
    grant_type: "authorization_code",
    redirect_uri: REDIRECT_URI,
  });
  const r = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {"content-type": "application/x-www-form-urlencoded", "cache-control": "no-cache"},
    body: body.toString(),
  });
  const j = await r.json();
  if (!j.access_token) {
    return page("Token exchange failed", `<div class="card"><h1>Could not connect</h1><p>TikTok returned: ${(j.error_description || j.error || "unknown error")}</p><a class="btn" href="/auth">Try again</a></div>`, env);
  }
  const data = {
    mode: c.mode,
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    open_id: j.open_id,
    expires_at: Date.now() + (j.expires_in || 86400) * 1000,
  };
  let loc = "/publish";
  const headers = new Headers({location: loc});
  headers.append("set-cookie", setSessionCookie(data));
  if (env.CONFIG) {
    const sid = crypto.randomUUID();
    await env.CONFIG.put("session:" + sid, JSON.stringify(data), {expirationTtl: 60 * 60 * 24 * 30});
    await env.CONFIG.put("current_session", JSON.stringify(data), {expirationTtl: 60 * 60 * 24 * 30});
    loc = "/publish?s=" + sid;
    headers.set("location", loc);
  }
  return new Response(null, {status: 302, headers});
}

async function creatorInfo(req, env, url) {
  const s = await session(req, env, url);
  if (!s) return json({error: "not_connected"}, 401);
  const r = await fetch(API + "/post/publish/creator_info/query/", {
    method: "POST",
    headers: {authorization: "Bearer " + s.access_token, "content-type": "application/json; charset=UTF-8"},
    body: "{}",
  });
  const j = await r.json();
  return json(j, r.status);
}


async function bootstrap(request, url, env) {
  const cors = {"access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST, OPTIONS"};
  const hdr = (extra) => Object.assign({"content-type": "application/json"}, cors, extra || {});
  if (request.method === "OPTIONS") return new Response(null, {headers: cors});
  if (!env.CONFIG) return new Response(JSON.stringify({error: "no_kv"}), {status: 500, headers: hdr()});
  const slot = url.searchParams.get("slot") === "sandbox" ? "sandbox" : "production";
  const raw = await request.text();
  let body;
  try { body = JSON.parse(raw); } catch (e) { body = Object.fromEntries(new URLSearchParams(raw)); }
  if (!body || typeof body !== "object") body = {};
  const s = (body.client_secret || "").toString().trim();
  const k = (body.client_key || "").toString().trim();
  if (slot === "production") {
    const existing = await env.CONFIG.get("client_secret");
    if (existing) return new Response(JSON.stringify({error: "already_set"}), {status: 409, headers: hdr()});
    if (s.length < 10) return new Response(JSON.stringify({error: "too_short"}), {status: 400, headers: hdr()});
    await env.CONFIG.put("client_secret", s);
    return new Response(JSON.stringify({ok: true, slot: "production"}), {status: 200, headers: hdr()});
  }
  if (s.length < 10) return new Response(JSON.stringify({error: "too_short"}), {status: 400, headers: hdr()});
  await env.CONFIG.put("sandbox_client_secret", s);
  if (k.length >= 10) await env.CONFIG.put("sandbox_client_key", k);
  return new Response(JSON.stringify({ok: true, slot: "sandbox", key_set: k.length >= 10}), {status: 200, headers: hdr()});
}

async function configState(env) {
  const kv = async (k) => (env.CONFIG ? !!(await env.CONFIG.get(k)) : false);
  return json({
    production: {client_key: true, client_secret: !!(env.TT_CLIENT_SECRET || await kv("client_secret"))},
    sandbox: {client_key: true, client_secret: !!(env.TT_SANDBOX_CLIENT_SECRET || await kv("sandbox_client_secret"))},
    sandbox_client_key_stored: await kv("sandbox_client_key"),
  });
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {status, headers: {"content-type": "application/json; charset=utf-8"}});
}

async function publishPage(req, env, url) {
  const s = await session(req, env, url);
  if (!s) {
    return new Response(null, {status: 302, headers: {location: "/auth"}});
  }
  return page("Publish a video", `
<div class="card">
<h1>Publish a video</h1>
<p>Signed in to TikTok. Loading the account this will post to…</p>
<div id="creator"><span class="pill">connecting…</span></div>

<label for="caption">Caption</label>
<textarea id="caption" maxlength="2200" placeholder="Write the caption for this video"></textarea>

<label for="privacy">Who can watch this video</label>
<select id="privacy"><option value="">Select privacy</option></select>

<h2>Interactions</h2>
<label class="chk"><input type="checkbox" id="allow_comment"> Allow comments</label>
<label class="chk"><input type="checkbox" id="allow_duet"> Allow Duet</label>
<label class="chk"><input type="checkbox" id="allow_stitch"> Allow Stitch</label>

<h2>Commercial content</h2>
<label class="chk"><input type="checkbox" id="commercial"> This post promotes a brand, product or service</label>
<div id="commercial_opts" style="display:none">
  <label class="chk"><input type="checkbox" id="brand_organic"> Your brand — you are promoting yourself or your own business</label>
  <label class="chk"><input type="checkbox" id="brand_content"> Branded content — you are promoting another brand or a third party</label>
</div>

<label for="video">Video file (MP4 or MOV, vertical)</label>
<input type="file" id="video" accept="video/mp4,video/quicktime">

<label class="chk"><input type="checkbox" id="consent"> By posting, you agree to TikTok's Music Usage Confirmation.</label>

<button class="btn gold" id="send" disabled>Publish to TikTok</button>
<button class="btn" id="send_inbox" disabled>Send to TikTok inbox as a draft</button>
<div class="note">Sending to the inbox puts the video in the account's TikTok inbox as a draft; the editor finishes the post inside the TikTok app.</div>
<div class="err" id="msg"></div>
<div class="note" id="progress"></div>
</div>
<script>
(function(){
  var SID=new URLSearchParams(location.search).get('s')||'';
  var Q=SID?('?s='+encodeURIComponent(SID)):'';
  var creatorEl=document.getElementById('creator');
  var privacyEl=document.getElementById('privacy');
  var send=document.getElementById('send');
  var msg=document.getElementById('msg');
  var progress=document.getElementById('progress');
  var info=null;

  function setPrivacyOptions(opts){
    privacyEl.innerHTML='<option value="">Select privacy</option>';
    var labels={PUBLIC_TO_EVERYONE:'Everyone',MUTUAL_FOLLOW_FRIENDS:'Friends',FOLLOWER_OF_CREATOR:'Followers',SELF_ONLY:'Only me'};
    opts.forEach(function(o){
      var op=document.createElement('option');
      op.value=o; op.textContent=labels[o]||o;
      privacyEl.appendChild(op);
    });
  }
  function disableIf(disabled,id){
    var el=document.getElementById(id);
    if(!el) return;
    el.disabled=!!disabled;
    if(disabled){ el.checked=false; el.parentElement.style.opacity=.5; }
  }
  fetch('/api/creator'+Q).then(function(r){return r.json();}).then(function(j){
    var d=(j.data||{});
    if(!d.creator_username){
      creatorEl.innerHTML='<span class="pill">not connected</span> <a href="/auth">Connect TikTok</a>';
      msg.textContent=(j.error&&j.error.message)||'';
      return;
    }
    info=d;
    creatorEl.innerHTML='<span class="pill">Posting to @'+d.creator_username+' ('+(d.creator_nickname||'')+')</span>';
    setPrivacyOptions(d.privacy_level_options||['SELF_ONLY']);
    disableIf(d.comment_disabled,'allow_comment');
    disableIf(d.duet_disabled,'allow_duet');
    disableIf(d.stitch_disabled,'allow_stitch');
  }).catch(function(){ creatorEl.innerHTML='<span class="pill">error loading account</span>'; });

  document.getElementById('commercial').addEventListener('change',function(){
    document.getElementById('commercial_opts').style.display=this.checked?'block':'none';
  });

  var sendInbox=document.getElementById('send_inbox');
  function refresh(){
    var hasVideo=document.getElementById('video').files.length>0;
    var ok=privacyEl.value && hasVideo && document.getElementById('consent').checked;
    send.disabled=!ok;
    if(sendInbox) sendInbox.disabled=!hasVideo;
  }
  ['change','input'].forEach(function(ev){
    document.addEventListener(ev,refresh);
  });

  send.addEventListener('click',function(){
    var f=new FormData();
    var file=document.getElementById('video').files[0];
    if(!file){ msg.textContent='Choose a video first.'; return; }
    var maxDur=info&&info.max_video_post_duration_sec;
    f.append('video',file);
    f.append('caption',document.getElementById('caption').value);
    f.append('privacy',privacyEl.value);
    f.append('allow_comment',document.getElementById('allow_comment').checked?'1':'0');
    f.append('allow_duet',document.getElementById('allow_duet').checked?'1':'0');
    f.append('allow_stitch',document.getElementById('allow_stitch').checked?'1':'0');
    f.append('commercial',document.getElementById('commercial').checked?'1':'0');
    f.append('brand_organic',document.getElementById('brand_organic').checked?'1':'0');
    f.append('brand_content',document.getElementById('brand_content').checked?'1':'0');
    send.disabled=true; msg.textContent='';
    progress.textContent='Uploading to TikTok… this can take a minute.';
    fetch('/api/post'+Q,{method:'POST',body:f}).then(function(r){return r.json();}).then(function(j){
      if(!j.publish_id){
        progress.textContent='';
        msg.textContent='Upload failed: '+((j.error&&j.error.message)||j.error||'unknown');
        send.disabled=false;
        return;
      }
      progress.textContent='Uploaded. TikTok is processing the post (publish id '+j.publish_id+').';
      var tries=0;
      var t=setInterval(function(){
        tries++;
        fetch('/api/status?id='+encodeURIComponent(j.publish_id)+(SID?'&s='+encodeURIComponent(SID):'')).then(function(r){return r.json();}).then(function(s){
          var st=s.data&&s.data.status;
          progress.textContent='Status: '+(st||'processing')+(s.data&&s.data.fail_reason?(' — '+s.data.fail_reason):'');
          if(st==='PUBLISH_COMPLETE'||st==='FAILED'||tries>20){ clearInterval(t); send.disabled=false; }
        }).catch(function(){ if(tries>20){clearInterval(t); send.disabled=false;} });
      },3000);
    }).catch(function(e){
      progress.textContent=''; msg.textContent='Network error: '+e.message; send.disabled=false;
    });
  });

  if(sendInbox) sendInbox.addEventListener('click',function(){
    var file=document.getElementById('video').files[0];
    if(!file){ msg.textContent='Choose a video first.'; return; }
    var f=new FormData();
    f.append('video',file);
    sendInbox.disabled=true; send.disabled=true; msg.textContent='';
    progress.textContent='Sending to the TikTok inbox\u2026';
    fetch('/api/inbox'+Q,{method:'POST',body:f}).then(function(r){return r.json();}).then(function(j){
      if(!j.publish_id){
        progress.textContent='';
        msg.textContent='Inbox upload failed: '+((j.error&&j.error.message)||j.error||'unknown');
        sendInbox.disabled=false; refresh(); return;
      }
      progress.textContent='Sent to the TikTok inbox (publish id '+j.publish_id+'). Open the TikTok app on the account to finish the post from Drafts.';
      sendInbox.disabled=false; refresh();
    }).catch(function(e){
      progress.textContent=''; msg.textContent='Network error: '+e.message; sendInbox.disabled=false; refresh();
    });
  });
})();
</script>
`, env) ;
}

async function postVideo(req, env, url) {
  const s = await session(req, env, url);
  if (!s) return json({error: "not_connected"}, 401);
  const form = await req.formData();
  const file = form.get("video");
  if (!file || typeof file === "string") return json({error: "no_video"}, 400);
  const size = file.size;
  const title = (form.get("caption") || "").toString().slice(0, 2200);
  const privacy = (form.get("privacy") || "").toString();
  if (!privacy) return json({error: "privacy_required"}, 400);

  const post_info = {
    title: title,
    privacy_level: privacy,
    disable_comment: form.get("allow_comment") !== "1",
    disable_duet: form.get("allow_duet") !== "1",
    disable_stitch: form.get("allow_stitch") !== "1",
  };
  if (form.get("commercial") === "1") {
    post_info.brand_organic_toggle = form.get("brand_organic") === "1";
    post_info.brand_content_toggle = form.get("brand_content") === "1";
  }
  const initBody = {
    post_info: post_info,
    source_info: {source: "FILE_UPLOAD", video_size: size, chunk_size: size, total_chunk_count: 1},
  };
  const r = await fetch(API + "/post/publish/video/init/", {
    method: "POST",
    headers: {authorization: "Bearer " + s.access_token, "content-type": "application/json; charset=UTF-8"},
    body: JSON.stringify(initBody),
  });
  const j = await r.json();
  if (!j.data || !j.data.upload_url) return json(j, r.status);

  const up = await fetch(j.data.upload_url, {
    method: "PUT",
    headers: {
      "content-type": "video/mp4",
      "content-length": String(size),
      "content-range": "bytes 0-" + (size - 1) + "/" + size,
    },
    body: file.stream(),
  });
  return json({publish_id: j.data.publish_id, upload_status: up.status});
}

async function inboxUpload(req, env, url) {
  const s = await session(req, env, url);
  if (!s) return json({error: "not_connected"}, 401);
  const form = await req.formData();
  const file = form.get("video");
  if (!file || typeof file === "string") return json({error: "no_video"}, 400);
  const size = file.size;
  const initBody = {
    source_info: {source: "FILE_UPLOAD", video_size: size, chunk_size: size, total_chunk_count: 1},
  };
  const r = await fetch(API + "/post/publish/inbox/video/init/", {
    method: "POST",
    headers: {authorization: "Bearer " + s.access_token, "content-type": "application/json; charset=UTF-8"},
    body: JSON.stringify(initBody),
  });
  const j = await r.json();
  if (!j.data || !j.data.upload_url) return json(j, r.status);
  const up = await fetch(j.data.upload_url, {
    method: "PUT",
    headers: {
      "content-type": "video/mp4",
      "content-length": String(size),
      "content-range": "bytes 0-" + (size - 1) + "/" + size,
    },
    body: file.stream(),
  });
  return json({publish_id: j.data.publish_id, upload_status: up.status, mode: s.mode || "production", target: "inbox_draft"});
}

async function inboxFromUrl(req, env, url) {
  const s = await session(req, env, url);
  if (!s) return json({error: "not_connected"}, 401);
  const src = url.searchParams.get("url");
  if (!src || !/^https:\/\//.test(src)) return json({error: "bad_url"}, 400);
  const vr = await fetch(src);
  if (!vr.ok) return json({error: "fetch_failed", status: vr.status}, 400);
  const buf = await vr.arrayBuffer();
  const size = buf.byteLength;
  if (!size) return json({error: "empty"}, 400);
  const initBody = {source_info: {source: "FILE_UPLOAD", video_size: size, chunk_size: size, total_chunk_count: 1}};
  const r = await fetch(API + "/post/publish/inbox/video/init/", {
    method: "POST",
    headers: {authorization: "Bearer " + s.access_token, "content-type": "application/json; charset=UTF-8"},
    body: JSON.stringify(initBody),
  });
  const j = await r.json();
  if (!j.data || !j.data.upload_url) return json({stage: "init", tiktok: j}, r.status);
  const up = await fetch(j.data.upload_url, {
    method: "PUT",
    headers: {
      "content-type": "video/mp4",
      "content-length": String(size),
      "content-range": "bytes 0-" + (size - 1) + "/" + size,
    },
    body: buf,
  });
  return json({ok: true, publish_id: j.data.publish_id, bytes: size, upload_status: up.status, mode: s.mode || "production"});
}

async function status(url, req, env) {
  const s = await session(req, env, url);
  if (!s) return json({error: "not_connected"}, 401);
  const id = url.searchParams.get("id");
  const r = await fetch(API + "/post/publish/status/fetch/", {
    method: "POST",
    headers: {authorization: "Bearer " + s.access_token, "content-type": "application/json; charset=UTF-8"},
    body: JSON.stringify({publish_id: id}),
  });
  const j = await r.json();
  return json(j, r.status);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname.replace(/\/+$/, "") || "/";
    try {
      if (p === "/") return landing(env);
      if (p === "/auth") return authRedirect(url, env);
      if (p === "/callback") return callback(url, request, env);
      if (p === "/publish") return publishPage(request, env, url);
      if (p === "/api/creator") return creatorInfo(request, env, url);
      if (p === "/api/post" && request.method === "POST") return postVideo(request, env, url);
      if (p === "/api/inbox" && request.method === "POST") return inboxUpload(request, env, url);
      if (p === "/api/inbox-url") return inboxFromUrl(request, env, url);
      if (p === "/api/status") return status(url, request, env);
      if (p === "/api/bootstrap") return bootstrap(request, url, env);
      if (p === "/api/config") return configState(env);
      return new Response("Not found", {status: 404});
    } catch (e) {
      return new Response("Error: " + e.message, {status: 500});
    }
  },
};
