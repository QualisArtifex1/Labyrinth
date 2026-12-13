<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1,user-scalable=no"><title>Labyrinth</title>
<style>
*{box-sizing:border-box;user-select:none;-webkit-user-select:none}body{margin:0;overflow:hidden;background:radial-gradient(ellipse at 48% 40%,#32594a,#16392f 66%,#0b241f);color:#fff5da;height:100dvh;font:15px system-ui}canvas,#felt{position:absolute;inset:0;touch-action:none}#felt{opacity:.18;mix-blend-mode:overlay}header,footer,button,.stats,.actions,.hint{display:flex;align-items:center}header{position:absolute;top:0;width:100%;padding:0 4%;height:82px;justify-content:space-between}h1{font:normal 36px Georgia;margin:0;display:flex;align-items:center;gap:13px;letter-spacing:-1px}svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}h1 svg{width:38px;height:38px;color:#ebc27b}.stats{position:absolute;left:50%;transform:translateX(-50%);gap:26px}.stats div{display:grid;grid-template-columns:auto auto;gap:1px 11px;align-items:center}.stats svg{grid-row:span 2;color:#e5be78;width:24px;height:24px}small{font:bold 10px system-ui;text-transform:uppercase;letter-spacing:2px;color:#dcccae}b{font:500 21px system-ui;font-variant-numeric:tabular-nums}.stats i{height:31px;border-left:1px solid #fff3}.actions{gap:12px}button{cursor:pointer;background:#ffffff09;color:inherit;border:1px solid #fff4;border-radius:32px;gap:9px;padding:0 18px;height:42px;font:500 14px system-ui}button:hover{background:#ffffff1a}#sound{width:42px;padding:0;justify-content:center}footer{position:absolute;bottom:0;width:100%;height:60px;justify-content:center;gap:24px;color:#e0e5d8;font-size:14px}.hint{gap:9px}footer svg{color:#e6c689}kbd{display:inline-block;border:1px solid #ffffff55;border-bottom-width:2px;padding:3px 7px;border-radius:5px;font:13px system-ui;background:#ffffff09}#msg{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);background:#112e27f5;border:1px solid #edc68880;border-radius:16px;text-align:center;padding:24px 42px;box-shadow:0 12px 45px #0006;white-space:nowrap}#msg strong{font:32px Georgia}#msg button{margin:20px auto 0;background:#e5c187;color:#182d25}#msg p{margin-bottom:0}
@media(max-width:800px),(max-height:560px){header{height:54px;padding:0 2%}h1{font-size:24px;gap:6px}h1 svg{width:25px}.stats{gap:12px}.stats div{grid-template-columns:auto}.stats svg,.actions span{display:none}button,#sound{width:34px;height:34px;justify-content:center;padding:0}.actions{gap:6px}b{font-size:15px}footer{height:36px;font-size:12px;gap:12px}kbd{font-size:11px;padding:1px 4px}}
@media(max-width:550px){h1 svg,.keys,.stats i{display:none}.stats{left:52%;gap:12px}h1{font-size:21px}small{font-size:8px}footer{bottom:12%}}
[hidden]{display:none!important}
.title{display:flex;gap:18px;align-items:center}
select{border:1px solid #ecd2a377;background:#16382f;color:#f2cf91;font:500 15px system-ui;border-radius:22px;padding:8px 12px;cursor:pointer}
#notice{position:absolute;left:50%;top:16%;transform:translateX(-50%);text-align:center;background:#102e27ed;padding:10px 16px;border-radius:12px;width:max-content;max-width:92%;font-size:14px;pointer-events:none}
#tilt,#center{display:none}
#tilt[aria-pressed=true]{background:#edca88;color:#12332a}
@media(max-width:1000px){.title{gap:8px}select{font-size:13px;padding:6px}h1{font-size:23px}h1 svg{display:none}.stats{left:54%}.stats svg{display:none}.stats div{grid-template-columns:auto}}
@media(max-width:700px){h1{display:none}.stats{left:53%}}
@media(pointer:coarse),(max-width:700px){.keys,.instructions{display:none}#tilt,#center{display:flex;width:auto;height:32px;padding:0 14px;font-size:13px}footer{gap:10px}#msg button{width:auto;padding:0 16px}}
@media(max-width:360px){.stats{gap:6px;left:52%}select{font-size:12px;padding:5px 2px}b{font-size:13px}}
#msg button{width:auto;padding:0 18px}
@media(pointer:coarse) and (min-aspect-ratio: 19/10) and (max-height:560px){
header{display:contents}h1{display:none}.title,.stats,.actions,footer{position:absolute;left:1%;width:15%;justify-content:center}
.title{top:15%}.stats{top:36%;transform:none;flex-direction:column;text-align:center;gap:15px}.stats i{display:none}
.actions,footer{left:auto;right:1%;flex-direction:column}.actions{top:14%;gap:14px}footer{height:auto;bottom:14%}
#tilt,#center{font-size:12px;padding:0 8px}select{font-size:12px;padding:6px 3px;max-width:100%}
#notice{top:2%;font-size:12px;padding:6px 12px}
}
</style>
<div id= felt></div><canvas id=view></canvas>
<header><div class=title><h1><svg viewBox="0 0 36 36"><path d="M15 2H2v32h32V2H21v13h6V9M9 27V9h6v12h12v6H15M9 15h6M21 27v7"/></svg>Labyrinth</h1><select id=level aria-label="Choose level" disabled><option>1 · Classic</option><option>2 · Hard</option><option>3 · Expert</option><option>4 · Master</option></select></div>
<section class=stats><div><svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="8.5"/><path d="M10 2h4m-2 0v3m6 3 2-2m-8 4v5"/></svg><small>Time</small><b id=time>00:00</b></div><i></i><div><svg viewBox="0 0 24 24"><path d="M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-4 1h8"/></svg><small>Best</small><b id=best>--:--</b></div></section>
<div class=actions><button id=sound aria-label="Mute sound"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path id=waves d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg></button><button id=restart aria-label="Restart"><svg viewBox="0 0 24 24"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg><span>Restart</span></button></div></header>
<div id=notice role=status hidden></div><footer><button id=tilt aria-pressed=false>Phone tilt</button><button id=center>Level</button><div class="hint instructions"><svg viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/></svg>Drag wheels or board · Tilt holds on release</div><div class="hint keys"><span><kbd>←</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>→</kbd></span> Tilt</div><div class="hint keys"><kbd>Space</kbd> Level board</div></footer>
<div hidden id=msg><strong>Course complete</strong><p id=result></p><button id=again>Play again</button></div>
<script>/*CODE*/</script></html>
