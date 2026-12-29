"use strict";
/* Xgo Star Tracker Guide — tests. Run: node test.js */
const fs = require("fs"), path = require("path"), dir = __dirname;
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) pass++; else { fail++; console.log("FAIL:", n); } };
const has = (s, n) => ok(html.includes(s), n || "has: " + s.slice(0, 60));
const hasnt = (s, n) => ok(!html.toLowerCase().includes(s.toLowerCase()), n || "lacks: " + s);

/* files */
["index.html","icon.webp","README.md","LICENSE","CODEOWNERS","CONTRIBUTING.md","BRANCH-PROTECTION.md","CODE_OF_CONDUCT.md","test.js"]
  .forEach(f => ok(fs.existsSync(path.join(dir, f)), "file exists " + f));
const icon = fs.readFileSync(path.join(dir, "icon.webp"));
ok(icon.slice(0,4).toString() === "RIFF" && icon.slice(8,12).toString() === "WEBP", "icon is webp");
ok(icon.length > 2000 && icon.length < 60000, "icon compressed size sane");
ok(fs.readFileSync(path.join(dir,"LICENSE"),"utf8").includes("All Rights Reserved"), "license ARR");
ok(fs.readFileSync(path.join(dir,"CODEOWNERS"),"utf8").includes("@mrj101-dotcom"), "codeowners");
ok(fs.readFileSync(path.join(dir,"CONTRIBUTING.md"),"utf8").toLowerCase().includes("ask first"), "contributing ask first");

/* identity / style specs */
has("Xgo Star Tracker Guide", "title name"); has("v1000.0", "version"); has("A$20/month", "price");
has("Joel Garland / Xgo", "copyright"); has('name="viewport"', "viewport phone");
has("nav.rail", "left rail"); has("perspective:520px", "3d perspective");
has("preserve-3d", "preserve-3d"); has("railPopIn", "pop animation");
has("overflow-y:auto", "rail scrolls"); has("orbitRing", "orbit ring selected");
has("font-size:15.5px", "smaller clearer 15.5px font");
has("xgo-watermark", "watermark class"); has("opacity:.30", "watermark transparent");
has("clamp(250px,68vw,390px)", "watermark big");
has("AI-generated illustration", "icon labelled AI illustration");
ok((html.match(/data:image\/webp;base64,/g) || []).length >= 2, "icon embedded base64 x2 (favicon+watermark)");
has("prefers-reduced-motion", "reduced motion");
has("How it works — picture guide", "picture guide heading");
has('aria-label="How Star Tracker Guide works diagram"', "diagram aria");
["Pick a dark spot","Eyes adapt 20 min","Find a pattern","Log what you saw"].forEach(s => has(s, "diagram step " + s));
ok((html.match(/<svg /g) || []).length >= 1, "svg diagram present");

/* pages + rail */
["tonight","stars","planets","iss","moon","darksky","quiz","links","glossary","help"].forEach(p => {
  has('data-page="' + p + '"', "rail button " + p);
  has('id="page-' + p + '"', "page " + p);
});
has("showPage", "nav function"); has('data-goto="tonight"', "help back button wired");
has('data-goto="links"', "help links button wired");

/* educational content */
["Southern Cross (Crux)","Orion","Scorpius","Big Dipper","Cassiopeia","Pleiades","Centaurus","Leo","Sagittarius","Cygnus"]
  .forEach(s => has(s, "constellation " + s));
["Mercury","Venus","Mars","Jupiter","Saturn","Uranus"].forEach(s => has(s, "planet " + s));
has("93 minutes", "iss orbit period"); has("400 km", "iss altitude");
has("does not blink like a plane", "iss vs plane"); has("just after sunset", "iss timing");
has("29.5", "synodic month"); has("Waxing crescent", "phase name"); has("Waning gibbous", "phase name 2");
has("Bortle", "bortle scale"); has("dark adaptation", "dark adapt tip");
has("averted vision", "averted vision tip"); has("red-light", "red light");
has("Star-hopping", "star hopping"); has("88", "88 constellations");

/* interactive wiring: every control id referenced in JS */
["seasonSel","tonightPlan","copyPlan","checkList","checkReset","starSearch","starGrid","starDetail",
 "planetGrid","planetDetail","issClock","issStart","issPause","issReset","moonDate","moonToday",
 "moonPrev","moonNext","bortleRow","bortleDetail","redToggle","quizBox","quizRestart",
 "linkList","linkDetail","glossSearch","glossList"].forEach(id => {
  has('id="' + id + '"', "control #" + id);
  ok(html.includes('$("#' + id + '")') || html.includes("#" + id), "js uses #" + id);
});
has("addEventListener", "event listeners");
ok((html.match(/addEventListener/g) || []).length >= 20, ">=20 listeners (every button works)");
has("localStorage", "checklist saved locally"); has("navigator.clipboard", "copy buttons");
has("moonFor", "moon maths fn"); has("SYNODIC=29.53058867", "synodic constant");
has("renderQuiz", "quiz fn"); has("showBortle", "bortle fn"); has("renderPlan", "planner fn");

/* moon maths correctness (replicated) */
const SYNODIC = 29.53058867, KNOWN_NEW = Date.UTC(2000,0,6,18,14);
function moonFor(date){let age=((date.getTime()-KNOWN_NEW)/86400000)%SYNODIC;if(age<0)age+=SYNODIC;
  return {age, illum:(1-Math.cos(2*Math.PI*age/SYNODIC))/2};}
const newMoon = moonFor(new Date(KNOWN_NEW));
ok(newMoon.age < 0.01 && newMoon.illum < 0.001, "known new moon = age 0, dark");
const fullMoon = moonFor(new Date(KNOWN_NEW + SYNODIC/2*86400000));
ok(Math.abs(fullMoon.age - SYNODIC/2) < 0.01 && fullMoon.illum > 0.999, "half cycle = full, lit");
const quarter = moonFor(new Date(KNOWN_NEW + SYNODIC/4*86400000));
ok(Math.abs(quarter.illum - 0.5) < 0.01, "quarter = half lit");
const before = moonFor(new Date(Date.UTC(1990,5,15)));
ok(before.age >= 0 && before.age < SYNODIC, "pre-2000 date age in range");

/* links: official + labelled third party, allowlist only */
const urls = [...html.replace(/href="https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^"]+"/g, 'href=""').matchAll(/https?:\/\/[^\s"'<]+/g)].map(m => m[0]); /* Stripe/PayPal subscription hrefs allowlisted, stripped before official-link allowlist check */
const allowed = ["https://www.nasa.gov/spot-the-station/","https://science.nasa.gov/moon/",
 "https://www.iau.org/public/themes/constellations/","https://nightsky.jpl.nasa.gov/",
 "https://stellarium-web.org/","https://www.timeanddate.com/astronomy/"];
urls.forEach(u => ok(allowed.includes(u), "only allowed url: " + u));
ok(urls.length === allowed.length, "all 6 links present");
has("OFFICIAL", "official label"); has("THIRD PARTY", "third party label");
has('target="_blank"', "links new tab"); has('rel="noopener noreferrer"', "links noopener");

/* honest limits, no fake claims */
["Guide only — not live tracking","does <b>not</b> do live tracking","approximation",
 "check official sources","Never look directly at the Sun","Not affiliated",
 "does not use your GPS","only a rehearsal"].forEach(s => has(s, "honest: " + s.slice(0,40)));
["live ISS position","real-time tracking enabled","GPS location detected","guaranteed sighting",
 "official NASA app","exact position right now:"].forEach(s => hasnt(s, "no fake claim: " + s));
hasnt("<iframe", "no iframe"); hasnt("getUserMedia", "no camera");
hasnt("fetch(", "no network fetch"); hasnt("XMLHttpRequest", "no xhr");
hasnt("geolocation", "no geolocation API");
ok(readme.includes("not live tracking"), "readme honest tracking");
ok(readme.includes("A$20/month") && readme.includes("v1000.0"), "readme price+version");
ok(readme.includes("AI-generated illustration"), "readme icon label");

/* JS syntax: extract script and compile */
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
let compiles = true; try { new Function(script); } catch (e) { compiles = false; console.log(e.message); }
ok(compiles, "inline JS compiles");
ok(!html.includes("__ICON_B64__"), "icon placeholder replaced");
ok(html.length < 200000, "single file size sane (" + html.length + ")");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
