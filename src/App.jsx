import { useState, useEffect } from "react";
import { createBooking, fetchBootstrap, loginStaff, logoutStaff, updateAvailability } from "./api.js";
import { BARBERS, DAYS, GALLERY, SERVICES, SITE_IMAGES, SLOTS, initAvail } from "./domain.js";

const HERO_IMAGES = [
  SITE_IMAGES.hero,
  SITE_IMAGES.heroAlt,
  SITE_IMAGES.shopFloor,
  SITE_IMAGES.fadeFocus,
  SITE_IMAGES.barberDetail,
];

const readStored = (key, fallback) => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStored = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage can fail in private browsing; the app still works in memory. */
  }
};

/* ─── STYLES ─────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=DM+Sans:wght@300;400;500;600&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}

/* ── TOKENS ── */
:root{
  --ink:#0e0e0e;
  --ink2:#1a1a1a;
  --ink3:#2a2a2a;
  --paper:#f4f1eb;
  --paper2:#ede9e0;
  --paper3:#e5e0d5;
  --paper4:#ddd8cc;
  --chalk:#f9f7f2;
  --red:#c94040;
  --red2:#a83030;
  --muted:#888074;
  --muted2:#b0a898;
  --border:rgba(14,14,14,0.1);
  --border2:rgba(14,14,14,0.2);
  --shadow:0 2px 24px rgba(14,14,14,0.08);
  --shadow-lg:0 8px 60px rgba(14,14,14,0.14);
}

/* ── DARK TOKEN OVERRIDE ── */
.dark{
  --ink:#f4f1eb;
  --ink2:#e5e0d5;
  --ink3:#ccc6b8;
  --paper:#0e0e0e;
  --paper2:#141414;
  --paper3:#1c1c1c;
  --paper4:#242424;
  --chalk:#0a0a0a;
  --red:#e05050;
  --red2:#c94040;
  --muted:#6a6460;
  --muted2:#4a4540;
  --border:rgba(244,241,235,0.08);
  --border2:rgba(244,241,235,0.16);
}

body{
  font-family:'DM Sans',sans-serif;
  background:var(--paper);
  color:var(--ink);
  overflow-x:hidden;
  transition:background .45s,color .45s;
}

/* ── GRAIN ── */
.grain{position:fixed;inset:0;pointer-events:none;z-index:2;opacity:.04;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size:160px;mix-blend-mode:multiply}
.dark .grain{mix-blend-mode:screen;opacity:.035}

/* ── NAV ── */
.nav{
  position:fixed;top:0;left:0;right:0;z-index:600;
  height:68px;padding:0 40px;
  display:flex;align-items:center;justify-content:space-between;
  background:var(--paper);border-bottom:1px solid var(--border);
  transition:background .45s,border-color .45s;
}
.nav-logo{
  font-family:'Bebas Neue',sans-serif;font-size:1.5rem;letter-spacing:.06em;
  cursor:pointer;color:var(--ink);line-height:1;
}
.nav-logo b{color:var(--red)}
.nav-links{display:flex;gap:0;align-items:center}
.nav-a{
  background:none;border:none;cursor:pointer;
  font-family:'DM Mono',monospace;font-size:.65rem;font-weight:400;
  letter-spacing:.1em;text-transform:uppercase;color:var(--muted);
  padding:8px 14px;transition:color .15s;position:relative;
}
.nav-a::after{content:'';position:absolute;bottom:0;left:14px;right:14px;height:1px;background:var(--red);transform:scaleX(0);transition:transform .2s;transform-origin:left}
.nav-a:hover,.nav-a.on{color:var(--ink)}
.nav-a.on::after{transform:scaleX(1)}
.nav-r{display:flex;align-items:center;gap:12px}
.nav-portal-btn{
  background:none;border:1px solid var(--border2);color:var(--muted);cursor:pointer;
  font-family:'DM Mono',monospace;font-size:.6rem;font-weight:400;letter-spacing:.12em;text-transform:uppercase;
  padding:7px 14px;transition:all .2s;
}
.nav-portal-btn:hover{border-color:var(--ink);color:var(--ink)}

/* THEME TOGGLE */
.tt{display:flex;align-items:center;gap:10px;cursor:pointer;padding:6px 0}
.tt-label{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.tt-track{width:40px;height:22px;background:var(--paper3);border:1px solid var(--border2);border-radius:11px;position:relative;transition:all .3s;flex-shrink:0}
.tt-track.on{background:var(--ink)}
.tt-knob{position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:var(--muted2);transition:all .3s}
.tt-knob.on{left:21px;background:var(--paper)}

.nav-book{
  background:var(--ink);color:var(--paper);border:none;cursor:pointer;
  font-family:'Bebas Neue',sans-serif;font-size:1rem;letter-spacing:.1em;
  padding:10px 24px;transition:all .2s;line-height:1;
}
.nav-book:hover{background:var(--red)}

/* MOB BURGER */
.burger{display:none;flex-direction:column;gap:5px;background:none;border:none;cursor:pointer;padding:8px}
.burger span{display:block;width:22px;height:1.5px;background:var(--ink);transition:all .25s}
.burger.open span:nth-child(1){transform:translateY(6.5px) rotate(45deg)}
.burger.open span:nth-child(2){opacity:0}
.burger.open span:nth-child(3){transform:translateY(-6.5px) rotate(-45deg)}

/* MOB DRAWER */
.mob-draw{
  display:none;position:fixed;top:68px;left:0;right:0;bottom:0;z-index:590;
  background:var(--paper);border-top:1px solid var(--border);
  flex-direction:column;padding:32px 24px;gap:4px;overflow-y:auto;transition:background .45s;
}
.mob-draw.open{display:flex}
.mob-draw-a{
  background:none;border:none;cursor:pointer;text-align:left;
  font-family:'Bebas Neue',sans-serif;font-size:2.4rem;letter-spacing:.04em;
  color:var(--muted);padding:12px 0;border-bottom:1px solid var(--border);
  transition:color .15s;
}
.mob-draw-a:hover,.mob-draw-a.on{color:var(--ink)}
.mob-draw-book{
  background:var(--ink);color:var(--paper);border:none;cursor:pointer;
  font-family:'Bebas Neue',sans-serif;font-size:1.2rem;letter-spacing:.08em;
  padding:18px;text-align:center;margin-top:20px;
}

/* ── HERO ── */
.hero{
  height:100svh;min-height:720px;padding-top:68px;
  display:flex;align-items:flex-end;
  position:relative;overflow:hidden;background:var(--ink);
}
.hero-bg{
  position:absolute;inset:0;z-index:0;
  background-image:var(--hero-img);
  background-size:cover;background-position:center 42%;
  filter:brightness(.72) saturate(.82) contrast(1.04);
  transform:scale(1.01);
  opacity:0;
  transition:opacity 1.6s ease;
}
.hero-bg.is-active{
  opacity:1;
  animation:hero-ken-burns 8s ease-out;
}
@keyframes hero-ken-burns{
  from{transform:scale(1.06)}
  to{transform:scale(1.01)}
}
.hero::after{
  content:'';position:absolute;inset:0;z-index:0;
  background:
    linear-gradient(90deg,rgba(8,8,8,.78) 0%,rgba(8,8,8,.5) 35%,rgba(8,8,8,.14) 72%),
    linear-gradient(0deg,rgba(8,8,8,.76) 0%,rgba(8,8,8,.18) 42%,rgba(8,8,8,.28) 100%);
}
.hero-left{
  width:min(760px,100%);
  display:flex;flex-direction:column;justify-content:flex-end;
  padding:76px 48px 160px 40px;border-right:none;
  position:relative;z-index:1;
}
.hero-kicker{
  font-family:'DM Mono',monospace;font-size:.62rem;letter-spacing:.18em;
  text-transform:uppercase;color:#f0b7b7;margin-bottom:32px;
  display:flex;align-items:center;gap:14px;
}
.hero-kicker::before{content:'';display:block;width:28px;height:1px;background:#f0b7b7}
.hero-h1{
  font-family:'Bebas Neue',sans-serif;
  font-size:clamp(4.8rem,8.8vw,8.8rem);
  line-height:.92;letter-spacing:.01em;color:#f9f7f2;
  margin-bottom:32px;
  text-shadow:0 4px 34px rgba(0,0,0,.34);
}
.hero-h1 span{display:block}
.hero-h1 .r{color:#e85a5a}
.hero-sub{font-size:1rem;color:rgba(249,247,242,.78);line-height:1.65;max-width:390px;font-weight:300;margin-bottom:28px}
.hero-btns{display:flex;gap:12px;flex-wrap:wrap}
.hero-btn-p{
  background:#f9f7f2;color:#101010;border:none;cursor:pointer;
  font-family:'Bebas Neue',sans-serif;font-size:1.05rem;letter-spacing:.1em;
  padding:14px 36px;transition:background .2s;line-height:1;
}
.hero-btn-p:hover{background:#e85a5a;color:#fff}
.hero-btn-s{
  background:rgba(249,247,242,.08);color:#f9f7f2;border:1px solid rgba(249,247,242,.34);cursor:pointer;
  font-family:'DM Mono',monospace;font-size:.65rem;font-weight:400;letter-spacing:.1em;text-transform:uppercase;
  padding:14px 24px;transition:all .2s;backdrop-filter:blur(8px);
}
.hero-btn-s:hover{border-color:#f9f7f2;background:rgba(249,247,242,.14)}
.hero-proof-strip{
  position:absolute;left:40px;right:40px;bottom:28px;z-index:2;
  display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;
  max-width:760px;border:1px solid rgba(249,247,242,.18);
  background:rgba(249,247,242,.16);backdrop-filter:blur(14px);
}
.hero-stat{background:rgba(10,10,10,.38);padding:14px 18px}
.hero-stat-n{
  font-family:'Bebas Neue',sans-serif;font-size:1.65rem;line-height:1;
  color:#f9f7f2;margin-bottom:2px;
}
.hero-stat-l{font-family:'DM Mono',monospace;font-size:.54rem;letter-spacing:.12em;text-transform:uppercase;color:rgba(249,247,242,.62)}
.hero-scroll-hint{
  position:absolute;right:40px;bottom:30px;z-index:2;display:flex;align-items:center;gap:16px;
  font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.15em;text-transform:uppercase;color:rgba(244,241,235,.72);
  width:220px;
}
.hero-scroll-track{flex:1;height:1px;background:rgba(244,241,235,.28);position:relative;overflow:hidden}
.hero-scroll-fill{position:absolute;top:0;left:0;height:100%;width:40px;background:var(--red);animation:scroll-fill 2.5s ease-in-out infinite}
@keyframes scroll-fill{0%{left:-40px}100%{left:100%}}

/* ── TICKER ── */
.ticker{border-top:1px solid var(--border);border-bottom:1px solid var(--border);overflow:hidden;padding:14px 0;background:var(--paper2);transition:background .45s}
.ticker-track{display:flex;animation:tick 18s linear infinite;white-space:nowrap}
.ticker-item{display:flex;align-items:center;gap:24px;padding:0 32px;font-family:'DM Mono',monospace;font-size:.62rem;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);flex-shrink:0}
.ticker-sep{color:var(--red);font-size:.5rem}
@keyframes tick{from{transform:translateX(0)}to{transform:translateX(-50%)}}

/* ── SECTION SHELL ── */
.sec{padding:100px 40px;position:relative;transition:background .45s}
.sec-inner{max-width:1240px;margin:0 auto}
.sec-head{display:flex;align-items:flex-start;justify-content:space-between;gap:40px;margin-bottom:64px;flex-wrap:wrap}
.sec-eyebrow{font-family:'DM Mono',monospace;font-size:.6rem;letter-spacing:.18em;text-transform:uppercase;color:var(--red);margin-bottom:14px}
.sec-title{font-family:'Bebas Neue',sans-serif;font-size:clamp(3rem,6vw,5.5rem);letter-spacing:.02em;line-height:.95;color:var(--ink)}
.sec-desc{font-size:.88rem;color:var(--muted);line-height:1.8;max-width:300px;font-weight:300;align-self:flex-end;padding-bottom:4px}

/* ── SERVICES ── */
.srv-table{border-top:1px solid var(--border)}
.srv-row{
  display:flex;align-items:center;gap:0;
  border-bottom:1px solid var(--border);
  cursor:pointer;transition:background .15s;
  position:relative;overflow:hidden;
}
.srv-row::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--red);transform:scaleY(0);transition:transform .2s;transform-origin:bottom}
.srv-row:hover{background:var(--paper2)}
.srv-row:hover::before,.srv-row:hover .srv-name{transform:scaleY(1)}
.srv-row:hover .srv-n{color:var(--red)}
.dark .srv-row:hover{background:var(--paper3)}
.srv-n{font-family:'DM Mono',monospace;font-size:.6rem;letter-spacing:.1em;color:var(--muted2);padding:28px 24px;min-width:80px;border-right:1px solid var(--border);transition:color .2s}
.srv-info{flex:1;padding:28px 32px;min-width:0}
.srv-name{font-family:'Bebas Neue',sans-serif;font-size:1.6rem;letter-spacing:.03em;color:var(--ink);line-height:1;margin-bottom:4px}
.srv-desc{font-size:.78rem;color:var(--muted);font-weight:300}
.srv-meta{display:flex;align-items:center;gap:0;border-left:1px solid var(--border);flex-shrink:0}
.srv-dur{font-family:'DM Mono',monospace;font-size:.6rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:28px 24px;border-right:1px solid var(--border);white-space:nowrap}
.srv-price{font-family:'Bebas Neue',sans-serif;font-size:2.4rem;padding:20px 32px;color:var(--ink);white-space:nowrap;min-width:120px;text-align:right}

/* ── BARBERS ── */
.sec-alt{background:var(--paper2)}
.dark .sec-alt{background:var(--paper2)}
.barbers-rail{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--border)}
.bcard{background:var(--paper);padding:0;cursor:pointer;transition:background .2s;position:relative;overflow:hidden}
.dark .bcard{background:var(--paper2)}
.bcard:hover,.bcard.sel{background:var(--paper2)}
.dark .bcard:hover,.dark .bcard.sel{background:var(--paper3)}
.bcard-photo{
  position:relative;height:240px;overflow:hidden;background:var(--paper3);
}
.bcard-photo::before{
  content:'';position:absolute;inset:0;
  background-image:var(--barber-img);
  background-size:cover;background-position:center;
  filter:brightness(.62) saturate(.76) contrast(.96);
  transform:scale(1.02);
  transition:transform .45s cubic-bezier(.25,.46,.45,.94),filter .45s;
}
.bcard-photo::after{
  content:'';position:absolute;inset:0;
  background:linear-gradient(to top,rgba(14,14,14,.7),transparent 62%);
}
.bcard:hover .bcard-photo::before,.bcard.sel .bcard-photo::before{
  transform:scale(1.06);filter:brightness(.7) saturate(.82) contrast(1);
}
.bcard-top{padding:36px 32px 24px;border-bottom:1px solid var(--border)}
.bcard-initials{
  font-family:'Bebas Neue',sans-serif;font-size:3.5rem;line-height:1;
  color:var(--paper3);letter-spacing:.04em;margin-bottom:20px;
  transition:color .2s;
}
.dark .bcard-initials{color:var(--paper4)}
.bcard:hover .bcard-initials,.bcard.sel .bcard-initials{color:var(--red)}
.bcard-name{font-family:'Bebas Neue',sans-serif;font-size:2rem;letter-spacing:.02em;line-height:.95;color:var(--ink);margin-bottom:6px}
.bcard-title{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.14em;text-transform:uppercase;color:var(--red)}
.bcard-bot{padding:20px 32px 32px}
.bcard-bio{font-size:.82rem;color:var(--muted);line-height:1.7;font-weight:300;margin-bottom:18px}
.bcard-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px}
.bcard-tag{background:var(--paper3);font-family:'DM Mono',monospace;font-size:.55rem;letter-spacing:.1em;text-transform:uppercase;padding:4px 10px;color:var(--muted)}
.dark .bcard-tag{background:var(--paper4)}
.bcard-since{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted2)}

/* ── GALLERY ── */
.gallery-mosaic{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:240px;gap:1px;background:var(--border);border:1px solid var(--border)}
.gcell{position:relative;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;padding:0;background:var(--paper3);transition:background .45s;border:0;text-align:left}
.dark .gcell{background:var(--paper3)}
.gcell:first-child{grid-column:span 2;grid-row:span 2}
.gcell:nth-child(8),.gcell:nth-child(15){grid-column:span 2}
.gcell-inner{position:absolute;inset:0;background:var(--paper2);transition:transform .5s cubic-bezier(.25,.46,.45,.94);display:flex;align-items:center;justify-content:center}
.gcell-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.8) saturate(.82) contrast(.96)}
.dark .gcell-inner{background:var(--paper3)}
.gcell:hover .gcell-inner{transform:scale(1.03)}
.gcell:focus-visible{outline:2px solid var(--red);outline-offset:-2px;z-index:3}
.gallery-lightbox{position:fixed;inset:0;z-index:90;background:rgba(10,10,10,.92);display:grid;grid-template-columns:72px 1fr 72px;align-items:center;gap:16px;padding:28px;color:#f4f1eb}
.gallery-lightbox-img-wrap{min-width:0;height:calc(100vh - 112px);display:flex;align-items:center;justify-content:center}
.gallery-lightbox-img{max-width:100%;max-height:100%;object-fit:contain;box-shadow:0 20px 80px rgba(0,0,0,.45)}
.gallery-lightbox-btn,.gallery-lightbox-close{border:1px solid rgba(244,241,235,.28);background:rgba(244,241,235,.08);color:#f4f1eb;width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-family:'DM Mono',monospace;font-size:1.2rem;cursor:pointer;transition:background .2s,border-color .2s}
.gallery-lightbox-btn:hover,.gallery-lightbox-close:hover{background:rgba(244,241,235,.16);border-color:rgba(244,241,235,.55)}
.gallery-lightbox-close{position:absolute;top:22px;right:22px}
.gallery-lightbox-count{position:absolute;left:28px;bottom:22px;font-family:'DM Mono',monospace;font-size:.7rem;letter-spacing:.12em;color:rgba(244,241,235,.62)}
.gallery-cta{
  grid-column:span 3;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;
  padding:36px 40px;background:var(--paper2);text-align:left;position:relative;overflow:hidden;
}
.dark .gallery-cta{background:var(--paper3)}
.gallery-cta::before{content:'';position:absolute;top:0;left:0;bottom:0;width:3px;background:var(--red)}
.gallery-cta-eyebrow{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.16em;text-transform:uppercase;color:var(--red);margin-bottom:12px}
.gallery-cta-title{font-family:'Bebas Neue',sans-serif;font-size:clamp(2.2rem,4vw,3.2rem);letter-spacing:.02em;color:var(--ink);line-height:.95;margin-bottom:10px}
.gallery-cta-body{font-size:.82rem;color:var(--muted);line-height:1.7;font-weight:300;margin-bottom:22px;max-width:300px}
.gallery-cta-btn{
  background:var(--ink);color:var(--paper);border:none;cursor:pointer;
  font-family:'Bebas Neue',sans-serif;font-size:1rem;letter-spacing:.1em;
  padding:12px 28px;transition:background .2s;line-height:1;
}
.gallery-cta-btn:hover{background:var(--red)}

/* ── BOOKING ── */
.book-wrap{display:grid;grid-template-columns:1fr 340px;gap:1px;background:var(--border);align-items:start}
.book-main{background:var(--paper);padding:48px;transition:background .45s}
.dark .book-main{background:var(--paper2)}
.book-side{background:var(--paper2);position:sticky;top:80px;transition:background .45s}
.dark .book-side{background:var(--paper3)}

/* stepper */
.steps{display:flex;border-bottom:1px solid var(--border);margin-bottom:40px}
.step-item{flex:1;padding:16px 12px;display:flex;flex-direction:column;align-items:center;gap:6px;border-right:1px solid var(--border);position:relative}
.step-item:last-child{border-right:none}
.step-num{width:26px;height:26px;border:1px solid var(--border2);display:flex;align-items:center;justify-content:center;font-family:'DM Mono',monospace;font-size:.65rem;font-weight:500;color:var(--muted);transition:all .2s}
.step-num.cur{border-color:var(--red);background:var(--red);color:#fff}
.step-num.done{border-color:var(--ink);background:var(--ink);color:var(--paper)}
.step-lbl{font-family:'DM Mono',monospace;font-size:.55rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.step-lbl.active{color:var(--red)}

.book-title{font-family:'Bebas Neue',sans-serif;font-size:2.5rem;letter-spacing:.02em;color:var(--ink);margin-bottom:28px}

/* step 0 */
.bsrv-table{border-top:1px solid var(--border)}
.bsrv-row{display:flex;align-items:center;border-bottom:1px solid var(--border);cursor:pointer;transition:background .15s;position:relative}
.bsrv-row::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--red);transform:scaleY(0);transition:transform .2s;transform-origin:bottom}
.bsrv-row:hover,.bsrv-row.sel{background:var(--paper2)}
.dark .bsrv-row:hover,.dark .bsrv-row.sel{background:var(--paper3)}
.bsrv-row:hover::before,.bsrv-row.sel::before{transform:scaleY(1)}
.bsrv-n{font-family:'DM Mono',monospace;font-size:.55rem;color:var(--muted2);padding:18px 16px;min-width:52px;border-right:1px solid var(--border)}
.bsrv-info{flex:1;padding:18px 20px;min-width:0}
.bsrv-name{font-family:'Bebas Neue',sans-serif;font-size:1.3rem;letter-spacing:.03em;color:var(--ink);line-height:1;margin-bottom:2px}
.bsrv-desc{font-size:.72rem;color:var(--muted);font-weight:300;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bsrv-dur{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.08em;color:var(--muted);padding:18px 16px;border-left:1px solid var(--border);white-space:nowrap;flex-shrink:0}
.bsrv-price{font-family:'Bebas Neue',sans-serif;font-size:2rem;color:var(--ink);padding:14px 20px;border-left:1px solid var(--border);min-width:90px;text-align:right;flex-shrink:0}

/* step 1 barbers */
.bbarbers{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--border);border:1px solid var(--border)}
.bbcard{background:var(--paper2);padding:20px;cursor:pointer;transition:background .15s;border:none;position:relative}
.dark .bbcard{background:var(--paper3)}
.bbcard:hover,.bbcard.sel{background:var(--paper3)}
.dark .bbcard:hover,.dark .bbcard.sel{background:var(--paper4)}
.bbcard.sel::after{content:'✓';position:absolute;top:10px;right:10px;width:20px;height:20px;background:var(--ink);color:var(--paper);display:flex;align-items:center;justify-content:center;font-size:.7rem;font-family:'DM Mono',monospace}
.bbcard-init{font-family:'Bebas Neue',sans-serif;font-size:2.2rem;color:var(--muted2);margin-bottom:12px;line-height:1}
.bbcard.sel .bbcard-init,.bbcard:hover .bbcard-init{color:var(--red)}
.bbcard-name{font-family:'Bebas Neue',sans-serif;font-size:1.1rem;letter-spacing:.02em;color:var(--ink);line-height:1;margin-bottom:2px}
.bbcard-role{font-family:'DM Mono',monospace;font-size:.55rem;letter-spacing:.1em;text-transform:uppercase;color:var(--red);margin-bottom:8px}

/* step 2 time */
.days-strip{display:flex;gap:1px;background:var(--border);border:1px solid var(--border);margin-bottom:20px}
.day-btn{flex:1;padding:10px 4px;border:none;cursor:pointer;background:var(--paper2);font-family:'DM Mono',monospace;font-size:.6rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);transition:all .15s;text-align:center;min-height:44px}
.dark .day-btn{background:var(--paper3)}
.day-btn:hover{color:var(--ink)}
.day-btn.on{background:var(--ink);color:var(--paper)}
.time-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--border);border:1px solid var(--border)}
.tslot{padding:12px 8px;border:none;cursor:pointer;background:var(--paper2);font-family:'DM Mono',monospace;font-size:.7rem;letter-spacing:.06em;color:var(--muted);transition:all .15s;text-align:center;min-height:44px;display:flex;align-items:center;justify-content:center}
.dark .tslot{background:var(--paper3)}
.tslot:hover:not(.na){color:var(--ink);background:var(--paper3)}
.dark .tslot:hover:not(.na){background:var(--paper4)}
.tslot.on{background:var(--ink);color:var(--paper)}
.tslot.na{opacity:.25;cursor:not-allowed;text-decoration:line-through}

/* step 3 form */
.cform{display:flex;flex-direction:column;gap:1px;background:var(--border);border:1px solid var(--border)}
.cf-row2{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--border)}
.cf-grp{display:flex;flex-direction:column;background:var(--paper2);transition:background .45s}
.dark .cf-grp{background:var(--paper3)}
.cf-label{font-family:'DM Mono',monospace;font-size:.55rem;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);padding:12px 16px 0;display:block}
.cf-input{background:transparent;border:none;outline:none;padding:6px 16px 14px;font-family:'DM Sans',sans-serif;font-size:.9rem;color:var(--ink);font-weight:400;width:100%;min-height:52px}
.cf-input::placeholder{color:var(--muted2)}

/* sidebar */
.bside-hed{font-family:'DM Mono',monospace;font-size:.55rem;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);padding:20px 24px;border-bottom:1px solid var(--border)}
.bside-row{display:flex;justify-content:space-between;align-items:center;padding:14px 24px;border-bottom:1px solid var(--border)}
.bside-k{font-family:'DM Mono',monospace;font-size:.6rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.bside-v{font-family:'DM Mono',monospace;font-size:.7rem;font-weight:500;color:var(--ink);text-align:right;max-width:160px;word-break:break-all}
.bside-total-wrap{padding:20px 24px;border-bottom:1px solid var(--border)}
.bside-total-l{font-family:'DM Mono',monospace;font-size:.55rem;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:4px}
.bside-total{font-family:'Bebas Neue',sans-serif;font-size:3.5rem;line-height:1;color:var(--ink)}
.bside-loc{padding:20px 24px}
.bside-loc-line{font-family:'DM Mono',monospace;font-size:.65rem;color:var(--muted);line-height:1.7}

/* book nav */
.book-nav{display:flex;justify-content:space-between;align-items:center;margin-top:32px;padding-top:24px;border-top:1px solid var(--border)}
.btn-bk{background:none;border:1px solid var(--border2);color:var(--muted);cursor:pointer;font-family:'DM Mono',monospace;font-size:.62rem;letter-spacing:.1em;text-transform:uppercase;padding:12px 24px;transition:all .2s}
.btn-bk:hover{border-color:var(--ink);color:var(--ink)}
.btn-nx{background:var(--ink);color:var(--paper);border:none;cursor:pointer;font-family:'Bebas Neue',sans-serif;font-size:1rem;letter-spacing:.1em;padding:14px 36px;transition:background .2s;line-height:1}
.btn-nx:hover:not(:disabled){background:var(--red)}
.btn-nx:disabled{opacity:.3;cursor:not-allowed}

/* success */
.success-box{display:flex;flex-direction:column;align-items:flex-start;gap:16px;padding:48px}
.success-tag{font-family:'DM Mono',monospace;font-size:.6rem;letter-spacing:.18em;text-transform:uppercase;color:var(--red)}
.success-h{font-family:'Bebas Neue',sans-serif;font-size:4rem;line-height:.95;color:var(--ink)}
.success-p{font-size:.88rem;color:var(--muted);line-height:1.8;max-width:380px}

/* ── PORTAL ── */
.portal-wrap{display:grid;grid-template-columns:240px 1fr;gap:1px;background:var(--border);align-items:start}
.portal-left{background:var(--paper2);position:sticky;top:80px;border-right:1px solid var(--border);transition:background .45s}
.dark .portal-left{background:var(--paper3)}
.portal-barber-btn{display:flex;align-items:center;gap:14px;width:100%;padding:18px 20px;border:none;cursor:pointer;background:transparent;border-bottom:1px solid var(--border);transition:background .15s;text-align:left}
.portal-barber-btn:hover,.portal-barber-btn.on{background:var(--paper3)}
.dark .portal-barber-btn:hover,.dark .portal-barber-btn.on{background:var(--paper4)}
.pbb-init{font-family:'Bebas Neue',sans-serif;font-size:1.6rem;color:var(--muted2);line-height:1;width:36px;flex-shrink:0;transition:color .15s}
.portal-barber-btn.on .pbb-init,.portal-barber-btn:hover .pbb-init{color:var(--red)}
.pbb-name{font-family:'Bebas Neue',sans-serif;font-size:.95rem;letter-spacing:.03em;color:var(--ink);line-height:1}
.pbb-role{font-family:'DM Mono',monospace;font-size:.52rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-top:2px}
.portal-main{background:var(--paper);padding:40px;transition:background .45s}
.dark .portal-main{background:var(--paper2)}
.portal-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px;flex-wrap:wrap;gap:12px}
.portal-h{font-family:'Bebas Neue',sans-serif;font-size:2rem;letter-spacing:.02em;color:var(--ink)}
.portal-hint{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.av-chips{display:flex;flex-wrap:wrap;gap:4px}
.av-chip{padding:9px 16px;border:1px solid var(--border2);font-family:'DM Mono',monospace;font-size:.68rem;letter-spacing:.08em;cursor:pointer;transition:all .15s;user-select:none;background:var(--paper2);color:var(--muted);min-height:44px;display:flex;align-items:center}
.dark .av-chip{background:var(--paper3)}
.av-chip.on{border-color:var(--ink);background:var(--ink);color:var(--paper)}
.av-chip.on:hover{background:var(--red);border-color:var(--red)}
.av-chip:not(.on):hover{border-color:var(--ink);color:var(--ink)}
.portal-save{background:var(--ink);color:var(--paper);border:none;cursor:pointer;font-family:'Bebas Neue',sans-serif;font-size:1rem;letter-spacing:.1em;padding:14px 36px;margin-top:28px;transition:background .2s;line-height:1;display:block}
.portal-save:hover{background:var(--red)}
.portal-bookings{margin-top:32px;border-top:1px solid var(--border);padding-top:24px}
.portal-bookings-title{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:12px}
.portal-booking{display:grid;grid-template-columns:72px 1fr auto;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--border)}
.portal-booking-time{font-family:'Bebas Neue',sans-serif;font-size:1.4rem;color:var(--ink)}
.portal-booking-name{font-size:.82rem;color:var(--ink);margin-bottom:2px}
.portal-booking-meta{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}
.portal-booking-price{font-family:'Bebas Neue',sans-serif;font-size:1.6rem;color:var(--red)}
.portal-empty{font-size:.82rem;color:var(--muted);line-height:1.6}
.api-pill{display:inline-flex;align-items:center;gap:8px;margin-top:12px;font-family:'DM Mono',monospace;font-size:.56rem;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.api-pill::before{content:'';width:7px;height:7px;border-radius:50%;background:var(--red)}
.api-pill.on::before{background:#3f9f67}
.login-panel{max-width:520px;background:var(--paper);border:1px solid var(--border);padding:36px;transition:background .45s}
.dark .login-panel{background:var(--paper2)}
.login-title{font-family:'Bebas Neue',sans-serif;font-size:2.2rem;letter-spacing:.02em;color:var(--ink);margin-bottom:8px}
.login-copy{font-size:.84rem;color:var(--muted);line-height:1.7;margin-bottom:24px}
.login-fields{display:flex;flex-direction:column;gap:1px;background:var(--border);border:1px solid var(--border)}
.login-action{margin-top:24px;width:100%}
.portal-auth-row{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:20px;flex-wrap:wrap}
.portal-user{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.portal-logout{background:none;border:1px solid var(--border2);color:var(--muted);cursor:pointer;font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.1em;text-transform:uppercase;padding:10px 14px;transition:all .2s}
.portal-logout:hover{border-color:var(--ink);color:var(--ink)}

/* ── FOOTER ── */
.footer{border-top:1px solid var(--border);display:grid;grid-template-columns:1fr 1fr 1fr;background:var(--paper2);transition:background .45s}
.dark .footer{background:var(--paper2)}
.ft-col{padding:48px 40px;border-right:1px solid var(--border)}
.ft-col:last-child{border-right:none}
.ft-logo{font-family:'Bebas Neue',sans-serif;font-size:1.8rem;letter-spacing:.04em;color:var(--ink);margin-bottom:12px}
.ft-logo b{color:var(--red)}
.ft-body{font-size:.82rem;color:var(--muted);line-height:1.8;font-weight:300}
.ft-hed{font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.16em;text-transform:uppercase;color:var(--red);margin-bottom:16px}
.ft-line{font-family:'DM Mono',monospace;font-size:.65rem;color:var(--muted);line-height:2}
.footer-btm{border-top:1px solid var(--border);padding:16px 40px;display:flex;justify-content:space-between;font-family:'DM Mono',monospace;font-size:.58rem;letter-spacing:.06em;color:var(--muted2);background:var(--paper2);transition:background .45s}
.dark .footer-btm{background:var(--paper2)}

/* ── TOAST ── */
.toast{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);z-index:9000;background:var(--ink);color:var(--paper);padding:12px 24px;font-family:'DM Mono',monospace;font-size:.72rem;letter-spacing:.08em;animation:tup .3s ease;white-space:nowrap}
@keyframes tup{from{transform:translateX(-50%) translateY(12px);opacity:0}to{transform:translateX(-50%) translateY(0);opacity:1}}

/* ── ENTRANCE ── */
.fade-up{animation:fup .5s ease both}
@keyframes fup{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}

/* ── TABLET ── */
@media(max-width:1024px){
  .nav{padding:0 20px}
  .nav-links{display:none}
  .nav-portal-btn{display:none}
  .tt-label{display:none}
  .burger{display:flex}
  .hero{min-height:92svh}
  .hero-bg{background-position:58% center}
  .hero-left{padding:48px 24px 136px;border-right:none}
  .hero-proof-strip{left:24px;right:24px;bottom:32px;grid-template-columns:repeat(4,minmax(0,1fr));max-width:none}
  .hero-scroll-hint{display:none}
  .sec{padding:72px 24px}
  .barbers-rail{grid-template-columns:1fr 1fr}
  .gallery-mosaic{grid-template-columns:1fr 1fr;grid-auto-rows:220px}
  .gcell:first-child,.gcell:nth-child(8),.gcell:nth-child(15){grid-column:span 1;grid-row:span 1}
  .gcell{min-height:220px}
  .gallery-cta{grid-column:1/-1;padding:32px 28px}
  .gallery-lightbox{grid-template-columns:52px 1fr 52px;padding:22px 14px;gap:10px}
  .gallery-lightbox-img-wrap{height:calc(100vh - 96px)}
  .book-wrap{grid-template-columns:1fr}
  .book-side{display:none}
  .bbarbers{grid-template-columns:1fr 1fr}
  .portal-wrap{grid-template-columns:1fr}
  .portal-left{position:static;display:flex;overflow-x:auto}
  .portal-barber-btn{border-bottom:none;border-right:1px solid var(--border);flex-shrink:0}
  .footer{grid-template-columns:1fr 1fr}
  .ft-col:last-child{display:none}
  .footer-btm{padding:16px 24px}
  .srv-dur{display:none}
}

/* ── MOBILE ── */
@media(max-width:600px){
  .nav{height:60px;padding:0 16px}
  .nav-book{font-size:.85rem;padding:8px 16px}
  .mob-draw{top:60px}
  .hero{padding-top:60px;min-height:92svh}
  .hero-bg{background-position:62% center}
  .hero-left{padding:36px 16px 164px}
  .hero-h1{font-size:clamp(4rem,16vw,6rem)}
  .hero-kicker{font-size:.58rem;margin-bottom:20px}
  .hero-proof-strip{left:16px;right:16px;bottom:20px;grid-template-columns:1fr 1fr}
  .hero-stat{padding:12px 14px}
  .sec{padding:56px 16px}
  .sec-head{flex-direction:column;gap:16px;margin-bottom:40px}
  .sec-desc{max-width:100%}
  .sec-title{font-size:clamp(2.8rem,10vw,4rem)}
  .srv-n{padding:20px 14px;min-width:52px}
  .srv-info{padding:20px 16px}
  .srv-name{font-size:1.2rem}
  .srv-price{padding:12px 16px;min-width:70px;font-size:1.8rem}
  .barbers-rail{grid-template-columns:1fr}
  .gallery-mosaic{grid-template-columns:1fr;grid-auto-rows:210px}
  .gallery-cta{grid-column:1/-1;padding:28px 20px}
  .gcell:first-child,.gcell:nth-child(8),.gcell:nth-child(15){grid-column:span 1;grid-row:span 1}
  .gcell{min-height:200px}
  .gallery-lightbox{grid-template-columns:42px 1fr 42px;padding:56px 10px 30px;gap:8px}
  .gallery-lightbox-btn,.gallery-lightbox-close{width:40px;height:40px}
  .gallery-lightbox-close{top:10px;right:10px}
  .gallery-lightbox-img-wrap{height:calc(100vh - 100px)}
  .gallery-lightbox-count{left:14px;bottom:10px}
  .book-main{padding:20px 16px}
  .book-title{font-size:1.8rem;margin-bottom:20px}
  .bsrv-row{flex-wrap:nowrap}
  .bsrv-dur{display:none}
  .bsrv-price{font-size:1.5rem;padding:12px 14px;min-width:70px}
  .bbarbers{grid-template-columns:1fr}
  .time-grid{grid-template-columns:repeat(3,1fr)}
  .cf-row2{grid-template-columns:1fr}
  .steps{overflow-x:auto}
  .step-lbl{display:none}
  .book-nav{flex-direction:column-reverse;gap:8px}
  .btn-bk,.btn-nx{width:100%;text-align:center;padding:16px;min-height:52px}
  .portal-main{padding:20px 16px}
  .portal-top{flex-direction:column;align-items:flex-start}
  .portal-save{width:100%;text-align:center;padding:16px;min-height:52px}
  .portal-booking{grid-template-columns:1fr;gap:4px}
  .footer{grid-template-columns:1fr}
  .ft-col{padding:36px 16px;border-right:none;border-bottom:1px solid var(--border)}
  .ft-col:last-child{display:block;border-bottom:none}
  .footer-btm{flex-direction:column;gap:4px;text-align:center;padding:16px}
  .toast{left:12px;right:12px;transform:none;text-align:center}
  @keyframes tup{from{transform:translateY(12px);opacity:0}to{transform:none;opacity:1}}
  .hero-btns{flex-direction:column}
  .hero-btn-p,.hero-btn-s{text-align:center;width:100%;padding:16px}
  .days-strip{overflow-x:auto}
  .day-btn{min-width:52px;padding:10px 8px}
}
`;

function HeroSection({ onBook, onServices }) {
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setHeroIndex(i => (i + 1) % HERO_IMAGES.length), 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="hero">
      {HERO_IMAGES.map((img, i) => (
        <div key={img} className={`hero-bg${i === heroIndex ? " is-active" : ""}`} style={{ "--hero-img": `url(${img})` }} />
      ))}
      <div className="hero-left fade-up">
        <div className="hero-kicker">Birmingham's Finest — Est. 2014</div>
        <h1 className="hero-h1"><span>Sharp.</span><span className="r">Never</span><span>Ordinary.</span></h1>
        <p className="hero-sub">Three master barbers on Dudley Road. Precision fades, sculpted beards, and cuts that speak before you do.</p>
        <div className="hero-btns">
          <button className="hero-btn-p" onClick={onBook} data-h>Book an Appointment</button>
          <button className="hero-btn-s" onClick={onServices} data-h>See Services & Pricing</button>
        </div>
      </div>
      <div className="hero-proof-strip">
        {[["5", "Barbers"], ["500+", "Clients"], ["Mon-Sun", "Open"]].map(([n, l]) => (
          <div key={l} className="hero-stat">
            <div className="hero-stat-n">{n}</div>
            <div className="hero-stat-l">{l}</div>
          </div>
        ))}
      </div>
      <div className="hero-scroll-hint">
        <span>Scroll</span>
        <div className="hero-scroll-track"><div className="hero-scroll-fill" /></div>
      </div>
    </div>
  );
}

function ServicesBlock() {
  return (
    <div className="srv-table">
      {SERVICES.map(s => (
        <div key={s.id} className="srv-row" data-h>
          <div className="srv-n">{s.n}</div>
          <div className="srv-info">
            <div className="srv-name">{s.name}</div>
            <div className="srv-desc">{s.desc}</div>
          </div>
          <div className="srv-meta">
            <div className="srv-dur">{s.duration} min</div>
            <div className="srv-price">£{s.price}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function BarbersBlock({ onSelect, selected }) {
  return (
    <div className="barbers-rail">
      {BARBERS.map(b => (
        <div key={b.id} className={`bcard ${selected?.id === b.id ? "sel" : ""}`} onClick={() => onSelect && onSelect(b)} data-h>
          <div className="bcard-photo" style={{ "--barber-img": `url(${b.image})` }} />
          <div className="bcard-top">
            <div className="bcard-initials">{b.initials}</div>
            <div className="bcard-name">{[b.name, b.surname].filter(Boolean).join(" ")}</div>
            <div className="bcard-title">{b.title}</div>
          </div>
          <div className="bcard-bot">
            <div className="bcard-bio">{b.bio}</div>
            <div className="bcard-tags">{b.specialties.map(sp => <span key={sp} className="bcard-tag">{sp}</span>)}</div>
            <div className="bcard-since">Since {b.since}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function GalleryBlock({ onImageClick, onBook }) {
  return (
    <div className="gallery-mosaic">
      {GALLERY.map((g, i) => (
        <button key={g.id} className="gcell" onClick={() => onImageClick(i)} aria-label={`Open gallery image ${i + 1}: ${g.label}`} data-h>
          <div className="gcell-inner">
            <img
              className="gcell-img"
              src={g.image}
              alt={`${g.label} at Dudley Road Barbers`}
              loading={i < 2 ? "eager" : "lazy"}
              decoding="async"
            />
          </div>
        </button>
      ))}
      <div className="gallery-cta">
        <div className="gallery-cta-eyebrow">Ready for a fresh cut?</div>
        <div className="gallery-cta-title">Book Your Visit</div>
        <p className="gallery-cta-body">Walk-ins welcome · 351 Dudley Rd · Call 07410 119422</p>
        <button className="gallery-cta-btn" onClick={onBook} data-h>Book Now →</button>
      </div>
    </div>
  );
}

/* ─── COMPONENT ──────────────────────────────────────────────────── */
export default function App() {
  const [view, setView]           = useState("home");
  const [step, setStep]           = useState(0);
  const [selSrv, setSelSrv]       = useState(null);
  const [selB, setSelB]           = useState(null);
  const [selDay, setSelDay]       = useState("Mon");
  const [selTime, setSelTime]     = useState(null);
  const [form, setForm]           = useState({name:"",phone:"",email:"",notes:""});
  const [done, setDone]           = useState(false);
  const [avail, setAvail]         = useState(initAvail);
  const [bookings, setBookings]   = useState([]);
  const [avB, setAvB]             = useState(1);
  const [avDay, setAvDay]         = useState("Mon");
  const [toast, setToast]         = useState(null);
  const [mob, setMob]             = useState(false);
  const [dark, setDark]           = useState(()=>readStored("drb_theme", "light")==="dark");
  const [backendOnline, setBackendOnline] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [staffUser, setStaffUser] = useState(null);
  const [loginForm, setLoginForm] = useState({username:"admin",password:""});
  const [loginBusy, setLoginBusy] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(null);

  const t = (msg) => { setToast(msg); setTimeout(()=>setToast(null),2600); };

  useEffect(()=>writeStored("drb_theme", dark ? "dark" : "light"),[dark]);
  useEffect(()=>{
    if (galleryIndex === null) return;
    const onKey = (event) => {
      if (event.key === "Escape") setGalleryIndex(null);
      if (event.key === "ArrowLeft") setGalleryIndex(i => (i + GALLERY.length - 1) % GALLERY.length);
      if (event.key === "ArrowRight") setGalleryIndex(i => (i + 1) % GALLERY.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  },[galleryIndex]);
  useEffect(()=>{
    fetchBootstrap()
      .then((data)=>{
        setAvail(data.availability || initAvail());
        setBookings(data.bookings || []);
        setStaffUser(data.staff || null);
        setBackendOnline(true);
      })
      .catch(()=>{
        setAvail(readStored("drb_availability", initAvail()));
        setBookings(readStored("drb_bookings", []));
        setBackendOnline(false);
        setStaffUser(null);
      })
      .finally(()=>setDataReady(true));
  },[]);
  useEffect(()=>{ if(dataReady && !backendOnline) writeStored("drb_availability", avail); },[avail,dataReady,backendOnline]);
  useEffect(()=>{ if(dataReady && !backendOnline) writeStored("drb_bookings", bookings); },[bookings,dataReady,backendOnline]);

  const go = p => { setView(p); setMob(false); window.scrollTo({top:0,behavior:"smooth"}); };
  const rst = () => { setStep(0);setSelSrv(null);setSelB(null);setSelDay("Mon");setSelTime(null);setForm({name:"",phone:"",email:"",notes:""});setDone(false); };
  const startBooking = () => { go("book"); rst(); };
  const sv = SERVICES.find(s=>s.id===selSrv);
  const slots = selB ? SLOTS.map(t=>({t,ok:avail[selB.id]?.[selDay]?.[t]??false})) : [];
  const STEP_LABELS = ["Service","Barber","Time","Confirm"];
  const visibleBookings = bookings.filter(b=>b.barberId===avB && b.day===avDay).sort((a,b)=>a.time.localeCompare(b.time));

  const confirmBooking = async () => {
    if (!sv || !selB || !selTime || !form.name || !form.phone) return;
    const payload = {
      serviceId: sv.id,
      barberId: selB.id,
      day: selDay,
      time: selTime,
      customer: form.name,
      phone: form.phone,
      email: form.email,
      notes: form.notes,
    };

    try {
      setBookingBusy(true);
      if (backendOnline) {
        const data = await createBooking(payload);
        setBookings(data.bookings);
        setAvail(data.availability);
      } else {
        const booking = {
          id: `${Date.now()}-${selB.id}-${selTime}`,
          serviceId: sv.id,
          service: sv.name,
          price: sv.price,
          barberId: selB.id,
          barber: `${selB.name} ${selB.surname}`,
          day: selDay,
          time: selTime,
          customer: form.name,
          phone: form.phone,
          email: form.email,
          notes: form.notes,
          createdAt: new Date().toISOString(),
        };
        setBookings(prev=>[booking,...prev]);
        setAvail(prev=>({
          ...prev,
          [selB.id]: {
            ...prev[selB.id],
            [selDay]: {
              ...prev[selB.id][selDay],
              [selTime]: false,
            },
          },
        }));
      }
      t("✓ Booking confirmed!");
      setDone(true);
    } catch (err) {
      t(err.message || "Booking failed");
    } finally {
      setBookingBusy(false);
    }
  };

  const toggleAvailability = async (barberId, day, slot) => {
    if (!staffUser) {
      t("Staff login required");
      return;
    }
    const available = !(avail[barberId]?.[day]?.[slot] ?? false);
    const previous = avail;
    const next = {
      ...previous,
      [barberId]: {
        ...previous[barberId],
        [day]: {
          ...previous[barberId][day],
          [slot]: available,
        },
      },
    };
    setAvail(next);
    if (!backendOnline) return;
    try {
      const data = await updateAvailability({ barberId, day, slot, available });
      setAvail(data.availability);
    } catch (err) {
      setAvail(previous);
      t(err.message || "Availability update failed");
    }
  };

  const submitLogin = async () => {
    try {
      setLoginBusy(true);
      const auth = await loginStaff(loginForm);
      const data = await fetchBootstrap();
      setStaffUser(auth.staff || data.staff || null);
      setBookings(data.bookings || []);
      setAvail(data.availability || initAvail());
      setBackendOnline(true);
      setLoginForm(f=>({...f,password:""}));
      t("✓ Staff logged in");
    } catch (err) {
      t(err.message || "Login failed");
    } finally {
      setLoginBusy(false);
    }
  };

  const submitLogout = async () => {
    try {
      await logoutStaff();
      const data = await fetchBootstrap();
      setStaffUser(null);
      setBookings(data.bookings || []);
      setAvail(data.availability || initAvail());
      t("Logged out");
    } catch (err) {
      t(err.message || "Logout failed");
    }
  };

  const activeGallery = galleryIndex === null ? null : GALLERY[galleryIndex];

  return (
    <div className={dark?"dark":""} style={{background:"var(--paper)",color:"var(--ink)",minHeight:"100vh",transition:"background .45s,color .45s"}}>
      <style>{CSS}</style>
      <div className="grain"/>
      {activeGallery && (
        <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Gallery image viewer">
          <button className="gallery-lightbox-close" onClick={()=>setGalleryIndex(null)} aria-label="Close gallery">×</button>
          <button className="gallery-lightbox-btn" onClick={()=>setGalleryIndex(i=>(i+GALLERY.length-1)%GALLERY.length)} aria-label="Previous image">‹</button>
          <div className="gallery-lightbox-img-wrap">
            <img className="gallery-lightbox-img" src={activeGallery.image} alt={`${activeGallery.label} at Dudley Road Barbers`} />
          </div>
          <button className="gallery-lightbox-btn" onClick={()=>setGalleryIndex(i=>(i+1)%GALLERY.length)} aria-label="Next image">›</button>
          <div className="gallery-lightbox-count">{String(galleryIndex+1).padStart(2,"0")} / {String(GALLERY.length).padStart(2,"0")}</div>
        </div>
      )}

      {/* NAV */}
      <nav className="nav">
        <div className="nav-logo" onClick={()=>go("home")} data-h>Dudley Road <b>Barbers</b></div>
        <div className="nav-links">
          {["home","services","gallery","barbers"].map(p=>(
            <button key={p} className={`nav-a ${view===p?"on":""}`} onClick={()=>go(p)} data-h>
              {p.charAt(0).toUpperCase()+p.slice(1)}
            </button>
          ))}
        </div>
        <div className="nav-r">
          <button className="nav-portal-btn" onClick={()=>go("portal")} data-h>Portal</button>
          <div className="tt" onClick={()=>setDark(d=>!d)} data-h>
            <span className="tt-label">{dark?"Light":"Dark"}</span>
            <div className={`tt-track ${dark?"on":""}`}><div className={`tt-knob ${dark?"on":""}`}/></div>
          </div>
          <button className="nav-book" onClick={()=>{go("book");rst();}} data-h>Book Now</button>
          <button className={`burger ${mob?"open":""}`} onClick={()=>setMob(o=>!o)} aria-label="Menu">
            <span/><span/><span/>
          </button>
        </div>
      </nav>

      {/* DRAWER */}
      <div className={`mob-draw ${mob?"open":""}`}>
        {["home","services","gallery","barbers"].map(p=>(
          <button key={p} className={`mob-draw-a ${view===p?"on":""}`} onClick={()=>go(p)}>{p.charAt(0).toUpperCase()+p.slice(1)}</button>
        ))}
        <button className="mob-draw-a" onClick={()=>go("portal")}>Barber Portal</button>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 0",borderBottom:"1px solid var(--border)"}}>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:".7rem",letterSpacing:".1em",textTransform:"uppercase",color:"var(--muted)"}}>
            {dark?"☀ Light Mode":"☽ Dark Mode"}
          </span>
          <div className="tt" onClick={()=>setDark(d=>!d)}>
            <div className={`tt-track ${dark?"on":""}`}><div className={`tt-knob ${dark?"on":""}`}/></div>
          </div>
        </div>
        <button className="mob-draw-book" onClick={()=>{go("book");rst();}}>Book an Appointment →</button>
      </div>

      {/* ── HOME ── */}
      {view==="home" && (
        <>
          <HeroSection onBook={startBooking} onServices={()=>go("services")} />

          <div className="ticker">
            <div className="ticker-track">
              {[...Array(6)].map((_,i)=>["Skin Fade","Line-Up","Beard Sculpt","Taper Fade","Drop Fade","Curly Crop","Kids Cut","Flat Top","Caesar Cut"].map(s=>(
                <div key={`${i}-${s}`} className="ticker-item"><span className="ticker-sep">◆</span>{s}</div>
              )))}
            </div>
          </div>

          <div className="sec services-bg sec-alt">
            <div className="sec-inner">
              <div className="sec-head">
                <div>
                  <div className="sec-eyebrow">What we offer</div>
                  <div className="sec-title">Services<br/>& Pricing</div>
                </div>
                <p className="sec-desc">Every service delivered with the same care. We don't rush craft — each visit is an experience.</p>
              </div>
              <ServicesBlock/>
            </div>
          </div>

          <div className="sec">
            <div className="sec-inner">
              <div className="sec-head">
                <div>
                  <div className="sec-eyebrow">Meet the team</div>
                  <div className="sec-title">Our<br/>Barbers</div>
                </div>
                <p className="sec-desc">Three barbers. Three different styles. One standard — the highest.</p>
              </div>
              <BarbersBlock/>
            </div>
          </div>

          <div className="sec sec-alt">
            <div className="sec-inner">
              <div className="sec-head">
                <div>
                  <div className="sec-eyebrow">Our work</div>
                  <div className="sec-title">Cut<br/>Gallery</div>
                </div>
                <p className="sec-desc">Real cuts, real clients. No filters, no nonsense — just the work.</p>
              </div>
              <GalleryBlock onImageClick={setGalleryIndex} onBook={startBooking} />
            </div>
          </div>

          <div className="footer">
            {[
              { h:"Dudley Road Barbers", logo:true, body:"Three master barbers. Precision cuts, sculpted beards, and an atmosphere that feels like home on Dudley Road." },
              { h:"Visit Us", lines:["351 Dudley Rd, Birmingham B18 4HB","Mon–Fri: 9:00am – 6:00pm","Saturday: 9:00am – 5:00pm","Sunday: Open occasionally"] },
              { h:"Get in Touch", lines:["07410 119422","hello@dudleyroadbarbers.co.uk","","Instagram · Facebook · Google"] },
            ].map((col,i)=>(
              <div key={i} className="ft-col">
                {col.logo ? <><div className="ft-logo">Dudley Road <b>Barbers</b></div><p className="ft-body">{col.body}</p></>
                  : <><div className="ft-hed">{col.h}</div>{col.lines?.map(l=><div key={l} className="ft-line">{l||<br/>}</div>)}</>}
              </div>
            ))}
          </div>
          <div className="footer-btm">
            <span>© 2026 Dudley Road Barbers · All rights reserved</span>
            <span>Birmingham, UK</span>
          </div>
        </>
      )}

      {/* ── SERVICES ── */}
      {view==="services" && (
        <div className="sec" style={{paddingTop:120}}>
          <div className="sec-inner">
            <div className="sec-head">
              <div><div className="sec-eyebrow">What we offer</div><div className="sec-title">Services<br/>& Pricing</div></div>
              <p className="sec-desc">Every cut priced fairly, every service delivered with care.</p>
            </div>
            <ServicesBlock/>
          </div>
        </div>
      )}

      {/* ── GALLERY ── */}
      {view==="gallery" && (
        <div className="sec" style={{paddingTop:120}}>
          <div className="sec-inner">
            <div className="sec-head">
              <div><div className="sec-eyebrow">Our work</div><div className="sec-title">Cut<br/>Gallery</div></div>
              <p className="sec-desc">Real cuts, real clients. No filters — just the work.</p>
            </div>
            <GalleryBlock onImageClick={setGalleryIndex} onBook={startBooking} />
          </div>
        </div>
      )}

      {/* ── BARBERS ── */}
      {view==="barbers" && (
        <div className="sec" style={{paddingTop:120}}>
          <div className="sec-inner">
            <div className="sec-head">
              <div><div className="sec-eyebrow">The craftsmen</div><div className="sec-title">Our<br/>Barbers</div></div>
              <p className="sec-desc">Three barbers. Three different styles. One standard — the highest.</p>
            </div>
            <BarbersBlock/>
          </div>
        </div>
      )}

      {/* ── BOOK ── */}
      {view==="book" && (
        <div className="sec" style={{paddingTop:100}}>
          <div className="sec-inner">
            <div className="sec-head" style={{marginBottom:36}}>
              <div><div className="sec-eyebrow">Reserve your chair</div><div className="sec-title">Book an<br/>Appointment</div></div>
            </div>
            {done ? (
              <div className="book-wrap" style={{gridTemplateColumns:"1fr"}}>
                <div className="book-main success-box fade-up">
                  <div className="success-tag">✓ Booking Confirmed</div>
                  <div className="success-h">You're in.<br/>See you soon.</div>
                  <p className="success-p">{sv?.name} with {selB?.name} {selB?.surname} · {selDay} at {selTime}. We'll see you at 351 Dudley Rd.</p>
                  <button className="btn-nx" style={{marginTop:8}} onClick={rst} data-h>Book Another →</button>
                </div>
              </div>
            ):(
              <div className="book-wrap">
                <div className="book-main">
                  <div className="steps">
                    {STEP_LABELS.map((l,i)=>(
                      <div key={l} className="step-item">
                        <div className={`step-num ${step===i?"cur":step>i?"done":""}`}>{step>i?"✓":i+1}</div>
                        <div className={`step-lbl ${step===i?"active":""}`}>{l}</div>
                      </div>
                    ))}
                  </div>

                  {step===0 && <>
                    <div className="book-title">Choose a service</div>
                    <div className="bsrv-table">
                      {SERVICES.map(s=>(
                        <div key={s.id} className={`bsrv-row ${selSrv===s.id?"sel":""}`} onClick={()=>setSelSrv(s.id)} data-h>
                          <div className="bsrv-n">{s.n}</div>
                          <div className="bsrv-info"><div className="bsrv-name">{s.name}</div><div className="bsrv-desc">{s.desc}</div></div>
                          <div className="bsrv-dur">{s.duration} min</div>
                          <div className="bsrv-price">£{s.price}</div>
                        </div>
                      ))}
                    </div>
                    <div className="book-nav"><span/><button className="btn-nx" disabled={!selSrv} onClick={()=>setStep(1)} data-h>Next: Choose Barber →</button></div>
                  </>}

                  {step===1 && <>
                    <div className="book-title">Choose your barber</div>
                    <div className="bbarbers">
                      {BARBERS.map(b=>(
                        <div key={b.id} className={`bbcard ${selB?.id===b.id?"sel":""}`} onClick={()=>setSelB(b)} data-h>
                          <div className="bbcard-init">{b.initials}</div>
                          <div className="bbcard-name">{[b.name, b.surname].filter(Boolean).join(" ")}</div>
                          <div className="bbcard-role">{b.title}</div>
                        </div>
                      ))}
                    </div>
                    <div className="book-nav">
                      <button className="btn-bk" onClick={()=>setStep(0)} data-h>← Back</button>
                      <button className="btn-nx" disabled={!selB} onClick={()=>setStep(2)} data-h>Next: Pick a Time →</button>
                    </div>
                  </>}

                  {step===2 && <>
                    <div className="book-title">Pick your slot</div>
                    <div className="days-strip">
                      {DAYS.map(d=><div key={d} className={`day-btn ${selDay===d?"on":""}`} onClick={()=>{setSelDay(d);setSelTime(null);}} data-h>{d}</div>)}
                    </div>
                    <div className="time-grid">
                      {slots.map(({t,ok})=>(
                        <div key={t} className={`tslot ${!ok?"na":""} ${selTime===t?"on":""}`} onClick={()=>ok&&setSelTime(t)} data-h={ok||undefined}>{t}</div>
                      ))}
                    </div>
                    <div className="book-nav">
                      <button className="btn-bk" onClick={()=>setStep(1)} data-h>← Back</button>
                      <button className="btn-nx" disabled={!selTime} onClick={()=>setStep(3)} data-h>Next: Confirm →</button>
                    </div>
                  </>}

                  {step===3 && <>
                    <div className="book-title">Your details</div>
                    <div className="cform">
                      <div className="cf-row2">
                        <div className="cf-grp"><label className="cf-label">Full Name</label><input className="cf-input" placeholder="John Smith" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
                        <div className="cf-grp"><label className="cf-label">Phone</label><input className="cf-input" placeholder="07700 000000" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/></div>
                      </div>
                      <div className="cf-grp"><label className="cf-label">Email</label><input className="cf-input" placeholder="john@email.com" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></div>
                      <div className="cf-grp"><label className="cf-label">Notes (optional)</label><input className="cf-input" placeholder="Any specific style or requests…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
                    </div>
                    <div className="book-nav">
                      <button className="btn-bk" onClick={()=>setStep(2)} data-h>← Back</button>
                      <button className="btn-nx" disabled={!form.name||!form.phone||bookingBusy} onClick={confirmBooking} data-h>{bookingBusy?"Confirming...":"Confirm Booking →"}</button>
                    </div>
                  </>}
                </div>

                <div className="book-side">
                  <div className="bside-hed">Your Booking</div>
                  {[["Service",sv?.name||"—"],["Barber",selB?`${selB.name} ${selB.surname}`:"—"],["Day",selDay],["Time",selTime||"—"],["Duration",sv?`${sv.duration} min`:"—"]].map(([k,v])=>(
                    <div key={k} className="bside-row"><span className="bside-k">{k}</span><span className="bside-v">{v}</span></div>
                  ))}
                  {sv && <div className="bside-total-wrap"><div className="bside-total-l">Total</div><div className="bside-total">£{sv.price}</div></div>}
                  <div className="bside-loc">
                    <div className="bside-loc-line">351 Dudley Rd</div>
                    <div className="bside-loc-line">Birmingham B18 4HB</div>
                    <div className="bside-loc-line" style={{marginTop:8}}>Mon–Fri 9am–6pm</div>
                    <div className="bside-loc-line">Saturday 9am–5pm</div>
                    <div className="bside-loc-line">Sunday — open occasionally</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── PORTAL ── */}
      {view==="portal" && (
        <div className="sec" style={{paddingTop:100}}>
          <div className="sec-inner">
            <div className="sec-head" style={{marginBottom:36}}>
              <div><div className="sec-eyebrow">Staff access</div><div className="sec-title">Manage<br/>Availability</div></div>
            </div>
            {!staffUser ? (
              <div className="login-panel">
                <div className="login-title">Staff Login</div>
                <p className="login-copy">Barbers need to sign in before viewing bookings or changing availability.</p>
                <div className="login-fields">
                  <div className="cf-grp">
                    <label className="cf-label">Username</label>
                    <input className="cf-input" placeholder="admin" value={loginForm.username} onChange={e=>setLoginForm(f=>({...f,username:e.target.value}))}/>
                  </div>
                  <div className="cf-grp">
                    <label className="cf-label">Password</label>
                    <input className="cf-input" type="password" placeholder="Password" value={loginForm.password} onChange={e=>setLoginForm(f=>({...f,password:e.target.value}))}/>
                  </div>
                </div>
                <button className="btn-nx login-action" disabled={!loginForm.username||!loginForm.password||loginBusy||!backendOnline} onClick={submitLogin} data-h>{loginBusy?"Signing in...":"Sign In →"}</button>
                <div className={`api-pill ${backendOnline?"on":""}`}>{backendOnline?"Backend connected":"Backend offline"}</div>
              </div>
            ) : (
              <div className="portal-wrap">
                <div className="portal-left">
                  {BARBERS.map(b=>(
                    <button key={b.id} className={`portal-barber-btn ${avB===b.id?"on":""}`} onClick={()=>setAvB(b.id)} data-h>
                      <div className="pbb-init">{b.initials}</div>
                      <div><div className="pbb-name">{[b.name, b.surname].filter(Boolean).join(" ")}</div><div className="pbb-role">{b.title}</div></div>
                    </button>
                  ))}
                </div>
                <div className="portal-main">
                  <div className="portal-auth-row">
                    <div className="portal-user">Signed in as {staffUser.username}</div>
                    <button className="portal-logout" onClick={submitLogout} data-h>Logout</button>
                  </div>
                  <div className="portal-top">
                    <div className="portal-h">{BARBERS.find(b=>b.id===avB)?.name}'s Schedule</div>
                    <div className="portal-hint">Click slots to toggle availability</div>
                  </div>
                  <div className="days-strip" style={{marginBottom:20}}>
                    {DAYS.map(d=><div key={d} className={`day-btn ${avDay===d?"on":""}`} onClick={()=>setAvDay(d)} data-h>{d}</div>)}
                  </div>
                  <div className="av-chips">
                    {SLOTS.map(sl=>{
                      const on=avail[avB]?.[avDay]?.[sl]??false;
                      return <div key={sl} className={`av-chip ${on?"on":""}`} onClick={()=>toggleAvailability(avB,avDay,sl)} data-h>{sl}</div>;
                    })}
                  </div>
                  <button className="portal-save" onClick={()=>t("✓ Availability saved")} data-h>Save Changes →</button>
                  <div className={`api-pill ${backendOnline?"on":""}`}>{backendOnline?"Backend connected":"Local fallback"}</div>
                  <div className="portal-bookings">
                    <div className="portal-bookings-title">Bookings for {avDay}</div>
                    {visibleBookings.length ? visibleBookings.map(b=>(
                      <div key={b.id} className="portal-booking">
                        <div className="portal-booking-time">{b.time}</div>
                        <div>
                          <div className="portal-booking-name">{b.customer}</div>
                          <div className="portal-booking-meta">{b.service} · {b.phone}</div>
                        </div>
                        <div className="portal-booking-price">£{b.price}</div>
                      </div>
                    )) : (
                      <div className="portal-empty">No bookings for this barber on {avDay} yet.</div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
