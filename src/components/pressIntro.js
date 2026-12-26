/* Exact WebGL2 printing press opening engine extracted from thefold.news (press.ts + opening.ts) */
export function clearPressAttributes() {
  const root = document.documentElement;
  root.setAttribute('data-bar', '');
  root.removeAttribute('data-press');
  root.removeAttribute('data-hold');
}

function getCssVar(name, el = document.documentElement) {
  return getComputedStyle(el).getPropertyValue(name).trim();
}

function getCssMs(name, el = document.documentElement) {
  const value = getCssVar(name, el);
  const num = parseFloat(value) || 0;
  return /\d\s*ms$/.test(value) ? num : /\d\s*s$/.test(value) ? num * 1000 : num;
}

function motionEnabled() {
  return (
    document.documentElement.dataset.motion !== 'off' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

var C=e=>e!==`transparent`&&e!==`none`&&!/,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function w(...e){for(let t of e)t&&(t.width=0,t.height=0)}var T=e=>{let t=[],n=0,r=0;for(let i=0;i<e.length;i+=1){let a=e[i];a===`(`?n+=1:a===`)`?--n:a===`,`&&n===0&&(t.push(e.slice(r,i).trim()),r=i+1)}return t.push(e.slice(r).trim()),t.filter(Boolean)},E=(e,t,n=0)=>{if(!e||e===`auto`)return n;let r=parseFloat(e);return Number.isFinite(r)?e.trim().endsWith(`%`)?r/100*t:r:n},D=Math.PI*2,O=e=>{let t=(e??`repeat`).trim().split(/\s+/);if(t[0]===`repeat-x`)return[!0,!1];if(t[0]===`repeat-y`)return[!1,!0];let[n=`repeat`,r=n]=t;return[n!==`no-repeat`,r!==`no-repeat`]},k=e=>{let t=t=>parseFloat(e.getAttribute(t)??`0`)||0,n=new Path2D;switch(e.localName){case`path`:return new Path2D(e.getAttribute(`d`)??``);case`circle`:return n.arc(t(`cx`),t(`cy`),t(`r`),0,D),n;case`ellipse`:return n.ellipse(t(`cx`),t(`cy`),t(`rx`),t(`ry`),0,0,D),n;case`rect`:return n.rect(t(`x`),t(`y`),t(`width`),t(`height`)),n;case`line`:return n.moveTo(t(`x1`),t(`y1`)),n.lineTo(t(`x2`),t(`y2`)),n;case`polyline`:case`polygon`:{let t=(e.getAttribute(`points`)??``).trim().split(/[\s,]+/).map(Number);for(let e=0;e+1<t.length;e+=2)e===0?n.moveTo(t[0],t[1]):n.lineTo(t[e],t[e+1]);return e.localName===`polygon`&&n.closePath(),n}default:return null}},A=(e,t,n,r,i=`xMidYMid meet`)=>{if(!(t.width>0&&t.height>0))return;let[a=`xMidYMid`,o=`meet`]=i.trim().split(/\s+/),s=n/t.width,c=r/t.height,l=0,u=0;if(a!==`none`){let e=o===`slice`?Math.max(s,c):Math.min(s,c);s=c=e;let i=n-t.width*e,d=r-t.height*e;l=a.includes(`xMid`)?i/2:a.includes(`xMax`)?i:0,u=a.includes(`YMid`)?d/2:a.includes(`YMax`)?d:0}e.translate(l,u),e.scale(s,c),e.translate(-t.x,-t.y)},j=new Set([`defs`,`symbol`,`clipPath`,`mask`,`linearGradient`,`radialGradient`,`pattern`,`marker`,`title`,`desc`,`style`,`script`,`metadata`,`filter`,`text`]),M=new Map,N=e=>{let t=/url\("?(data:image\/svg\+xml[^")]*)"?\)/.exec(e)?.[1];if(!t)return null;if(M.has(t))return M.get(t);let n=null;try{let e=t.indexOf(`,`),r=t.slice(0,e),i=t.slice(e+1),a=r.includes(`;base64`)?atob(i):decodeURIComponent(i),o=new DOMParser().parseFromString(a,`image/svg+xml`).documentElement,[s,c,l,u]=(o.getAttribute(`viewBox`)??``).trim().split(/[\s,]+/).map(Number);o.localName===`svg`&&l>0&&u>0&&(n={box:{x:s,y:c,width:l,height:u},shapes:[...o.querySelectorAll(`path, circle, ellipse, rect, line, polyline, polygon`)]})}catch{n=null}return M.set(t,n),n};function P(e,t,n,r,i,a=0){let o=document.createElement(`canvas`);o.width=Math.round(t*i),o.height=Math.round((n+r)*i);let s=o.getContext(`2d`);s.scale(i,i);let c=getComputedStyle(e[0]||document.documentElement),l=c.getPropertyValue(`--paper`).trim()||`#101010`,u=c.getPropertyValue(`--ink`).trim()||`#F5F5F0`;s.fillStyle=l,s.fillRect(0,0,t,n+r);let d=document.createRange(),f=`letterSpacing`in s,p=(e,t)=>t>=a&&e<=a+n,m=(e,t,n,r,i)=>{if(s.fillStyle=t,n<=0){s.translate(r,i),s.fill(e,`evenodd`),s.translate(-r,-i);return}let a=1e5,o=s.getTransform();s.shadowColor=t,s.shadowBlur=n*Math.sqrt(Math.abs(o.a*o.d-o.b*o.c)),s.shadowOffsetX=o.a*(a+r)+o.c*i,s.shadowOffsetY=o.b*(a+r)+o.d*i,s.translate(-1e5,0),s.fill(e,`evenodd`),s.translate(a,0),s.shadowColor=`transparent`,s.shadowBlur=0,s.shadowOffsetX=0,s.shadowOffsetY=0},h=(e,t,n)=>{if(e.boxShadow===`none`||!n&&/^(.+?) 0px 0px 0px ([\d.]+)px$/.test(e.boxShadow))return;let r=T(e.boxShadow).reverse();for(let i of r){let r=/\binset\b/.test(i);if(r!==n)continue;let a=/(rgba?\([^)]*\)|color\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|#[0-9a-f]{3,8})/i.exec(i)?.[1];if(!a||!C(a))continue;let[o=0,c=0,l=0,u=0]=(i.replace(a,``).match(/-?[\d.]+px/g)??[]).map(parseFloat);if(s.save(),new Path2D().rect(t.left,t.top,t.width,t.height),r){let n=parseFloat(e.borderLeftWidth)||0,r=parseFloat(e.borderTopWidth)||0,i=parseFloat(e.borderRightWidth)||0,d=parseFloat(e.borderBottomWidth)||0,f=t.left+n,p=t.top+r,h=t.width-n-i,g=t.height-r-d,_=new Path2D;_.rect(f,p,h,g),s.clip(_);let v=Math.abs(o)+Math.abs(c)+l*2+Math.abs(u)+10,y=new Path2D;y.rect(f-v,p-v,h+v*2,g+v*2),y.rect(f+u,p+u,Math.max(0,h-u*2),Math.max(0,g-u*2)),m(y,a,l,o,c)}else{let e=new Path2D;e.rect(t.left-1e4,t.top-1e4,t.width+2e4,t.height+2e4),e.rect(t.left,t.top,t.width,t.height),s.clip(e,`evenodd`);let n=new Path2D;n.rect(t.left-u,t.top-u,t.width+u*2,t.height+u*2),m(n,a,l,o,c)}s.restore()}},g=(e,t,n,r,i)=>{let a=/^(repeating-)?linear-gradient\((.*)\)$/s.exec(e.trim());if(!a||r<=0||i<=0)return;let o=T(a[2]),c=180,l=o[0];if(/^to\s/.test(l)){let e=l.slice(3);c=e.includes(`top`)?e.includes(`left`)?315:e.includes(`right`)?45:0:e.includes(`bottom`)?e.includes(`left`)?225:e.includes(`right`)?135:180:e.includes(`left`)?270:90,o.shift()}else if(/^-?[\d.]+(deg|turn|rad|grad)$/.test(l)){let e=parseFloat(l);c=l.endsWith(`turn`)?e*360:l.endsWith(`grad`)?e*.9:l.endsWith(`rad`)?e*180/Math.PI:e,o.shift()}let u=c*Math.PI/180,d=Math.abs(r*Math.sin(u))+Math.abs(i*Math.cos(u)),f=Math.abs(r*Math.cos(u))+Math.abs(i*Math.sin(u));if(d<=0)return;let p=[];for(let e of o){let t=/^(.*?)(?:\s+(-?[\d.]+(?:px|%)))?(?:\s+(-?[\d.]+(?:px|%)))?$/s.exec(e);if(!t)continue;let n=e=>e===void 0?null:E(e,d)/d;p.push({colour:t[1].trim(),at:n(t[2])}),t[3]!==void 0&&p.push({colour:t[1].trim(),at:n(t[3])})}if(p.length===0)return;p[0].at===null&&(p[0].at=0),p[p.length-1].at===null&&(p[p.length-1].at=1);for(let e=1;e<p.length;e+=1){if(p[e].at!==null)continue;let t=e;for(;p[t].at===null;)t+=1;let n=p[e-1].at,r=p[t].at;for(let i=e;i<t;i+=1)p[i].at=n+(r-n)*(i-e+1)/(t-e+1)}for(let e=1;e<p.length;e+=1)p[e].at=Math.max(p[e].at,p[e-1].at);let m=p[0].at,h=p[p.length-1].at-m;s.save();let g=new Path2D;g.rect(t,n,r,i),s.clip(g),s.translate(t+r/2,n+i/2),s.rotate(u-Math.PI/2);try{let e=(e,t,n)=>{let r=s.createLinearGradient(-d/2+e*d,0,-d/2+(e+t)*d,0);for(let e of p)r.addColorStop(Math.min(1,Math.max(0,n(e.at))),e.colour);s.fillStyle=r};if(a[1]&&h>.001)for(let t=m-Math.ceil(m/h)*h,n=0;t<1&&n<400;t+=h,n+=1)e(t,h,e=>(e-m)/h),s.fillRect(-d/2+t*d,-f/2,h*d,f);else e(0,1,e=>e),s.fillRect(-d/2,-f/2,d,f)}catch{}s.restore()},_=(e,t)=>{if(!e.backgroundImage.includes(`linear-gradient`)||e.backgroundClip===`text`||e.webkitBackgroundClip===`text`)return;let n=T(e.backgroundImage),r=T(e.backgroundSize),i=T(e.backgroundPosition),a=T(e.backgroundRepeat);for(let e=n.length-1;e>=0;--e){let o=n[e];if(!/^(repeating-)?linear-gradient\(/.test(o))continue;let[c,l]=(r[e%r.length]??`auto`).split(/\s+/),u=c===`cover`||c===`contain`?t.width:E(c,t.width,t.width),d=c===`cover`||c===`contain`?t.height:E(l??c,t.height,t.height);if(u<=0||d<=0)continue;let[f=`0px`,p=`0px`]=(i[e%i.length]??`0px 0px`).split(/\s+/),m=t.left+E(f,t.width-u),h=t.top+E(p,t.height-d),[_,v]=O(a[e%a.length]);s.save();let y=new Path2D;y.rect(t.left,t.top,t.width,t.height),s.clip(y);let b=_?Math.ceil((m-t.left)/u):0,x=v?Math.ceil((h-t.top)/d):0,S=0;for(let e=h-x*d;e<t.bottom&&S<400;e+=d){for(let n=m-b*u;n<t.right&&S<400&&(g(o,n,e,u,d),_);n+=u,S+=1);if(!v)break}s.restore()}},v=(e,t,n,r,i)=>{let a=parseFloat(e.borderTopLeftRadius)||0,o=parseFloat(e.borderTopWidth)||0;if(a>0&&o>0&&e.borderTopStyle!==`none`&&`roundRect`in s){s.strokeStyle=e.borderTopColor,s.lineWidth=o,s.beginPath(),s.roundRect(t+o/2,n+o/2,r-o,i-o,Math.min(a,i/2)),s.stroke();return}let c=[[`top`,t,n,r,0],[`bottom`,t,n+i,r,0],[`left`,t,n,0,i],[`right`,t+r,n,0,i]];for(let[t,n,r,i,a]of c){let o=parseFloat(e.getPropertyValue(`border-${t}-width`))||0,c=e.getPropertyValue(`border-${t}-style`);if(o<=0||c===`none`||c===`hidden`)continue;s.strokeStyle=e.getPropertyValue(`border-${t}-color`),s.lineWidth=o,s.setLineDash(c===`dashed`?[o*3,o*3]:c===`dotted`?[o,o*2]:[]);let l=(t===`bottom`||t===`right`?-o:o)/2;s.beginPath(),i>0?(s.moveTo(n,r+l),s.lineTo(n+i,r+l)):(s.moveTo(n+l,r),s.lineTo(n+l,r+a)),s.stroke(),s.setLineDash([])}},y=0,b=(e,t,n,r,i,a)=>{let o=n+(r-(i+a))/2+i;if(!y){s.fillText(e,t,o);return}let c=t;for(let t of e)s.fillText(t,c,o),c+=s.measureText(t).width+y},x=new Map,S=(e,t)=>{let n=x.get(e);if(n)return n;let r=[],i=e,a=0;for(;i&&i!==document.documentElement;){let n=i===e?t:getComputedStyle(i);if(n.textDecorationLine&&n.textDecorationLine!==`none`)for(let e of n.textDecorationLine.split(/\s+/))(e===`underline`||e===`line-through`||e===`overline`)&&r.push({kind:e,style:n.textDecorationStyle,colour:n.textDecorationColor,thick:n.textDecorationThickness,offset:n.textUnderlineOffset,size:parseFloat(n.fontSize)||16,lift:a});if(n.display!==`inline`&&n.display!==`contents`)break;n.verticalAlign.endsWith(`px`)&&(a+=parseFloat(n.verticalAlign)||0),i=i.parentElement}return x.set(e,r),r},M=(e,t,r,i,o)=>{d.selectNodeContents(e);for(let e of d.getClientRects()){if(e.width<=.5||e.bottom<a||e.top>a+n)continue;let c=e.top+(e.height-(r+i))/2+r;for(let n of t){let t=n.size,i=c+n.lift,a=n.thick.endsWith(`px`)?parseFloat(n.thick):Math.max(1,Math.round(t/16)),l=n.kind===`line-through`?i-o/2:n.kind===`overline`?i-r+a/2:i+(n.offset.endsWith(`px`)?parseFloat(n.offset):Math.max(1,t*.09))+a/2;if(s.strokeStyle=n.colour,s.lineWidth=a,s.lineCap=`butt`,s.beginPath(),n.style===`wavy`){let t=a*1.5,n=Math.max(2.5,a*2.2),r=l+t;s.moveTo(e.left,r);let i=!0;for(let a=e.left;a<e.right;a+=n)s.quadraticCurveTo(a+n/2,r+(i?-t*2:t*2),a+n,r),i=!i;s.save();let o=new Path2D;o.rect(e.left,r-t*3,e.width,t*6),s.clip(o),s.stroke(),s.restore()}else s.setLineDash(n.style===`dashed`?[a*3,a*3]:n.style===`dotted`?[a,a]:[]),s.moveTo(e.left,l),s.lineTo(e.right,l),s.stroke(),n.style===`double`&&(s.beginPath(),s.moveTo(e.left,l+a*2),s.lineTo(e.right,l+a*2),s.stroke()),s.setLineDash([])}}},P=e=>`${e.fontStyle} ${e.fontWeight} ${e.fontSize} ${e.fontFamily}`,F=(e,t,r)=>{let i=e.data,o=S(r,t);if(!i.trim()&&o.length===0)return;s.font=P(t),f&&(s.letterSpacing=t.letterSpacing===`normal`?`0px`:t.letterSpacing),y=f?0:parseFloat(t.letterSpacing)||0,s.fillStyle=t.color,s.textBaseline=`alphabetic`;let c=s.measureText(`Hg`),l=c.fontBoundingBoxAscent??c.actualBoundingBoxAscent,u=c.fontBoundingBoxDescent??c.actualBoundingBoxDescent;if(o.length&&M(e,o,l,u,s.measureText(`x`).actualBoundingBoxAscent||(parseFloat(t.fontSize)||16)*.5),!i.trim())return;s.fillStyle=t.color;let p=t.textTransform===`uppercase`,m=e=>p?e.toUpperCase():e,h=t.fontVariantNumeric!==`normal`,g=parseFloat(t.letterSpacing)||0;for(let t of i.matchAll(/\S+/g)){let r=t.index,o=r+t[0].length;if(h&&/\d/.test(t[0])){let t=s,c=f?t.letterSpacing:``;f&&(t.letterSpacing=`0px`);for(let t=r;t<o;t+=1){d.setStart(e,t),d.setEnd(e,t+1);let r=d.getClientRects()[0];if(!r||r.width<=0||r.bottom<a||r.top>a+n)continue;let o=m(i[t]),c=/\d/.test(o)?(r.width-g-s.measureText(o).width)/2:0;s.fillText(o,r.left+c,r.top+(r.height-(l+u))/2+l)}f&&(t.letterSpacing=c);continue}d.setStart(e,r),d.setEnd(e,o);let c=[...d.getClientRects()].filter(e=>e.width>0);if(c.length===0||c[c.length-1].bottom<a||c[0].top>a+n)continue;if(c.every(e=>Math.abs(e.top-c[0].top)<2)){b(m(t[0]),c[0].left,c[0].top,c[0].height,l,u);continue}let p=r,_;for(let t=r;t<=o;t+=1){let n;t<o&&(d.setStart(e,t),d.setEnd(e,t+1),n=d.getClientRects()[0]),_&&(!n||Math.abs(n.top-_.top)>2)&&(b(m(i.slice(p,t))+(n?`-`:``),_.left,_.top,_.height,l,u),p=t,_=void 0),n&&!_&&(_=n)}}},I=(e,t,n)=>{let r=getComputedStyle(e),i=n?getComputedStyle(n):null,a=t=>{for(let n=e;n&&n.localName!==`symbol`&&n.localName!==`svg`;n=n.parentElement){let e=n.getAttribute(t);if(e!==null)return e}return null},o=(e,t,n)=>{if(!i)return t;let r=a(e);return r===`currentColor`?i.color:r===null?n??t:t},c=o(`fill`,r.fill,i?.fill),l=o(`stroke`,r.stroke,i?.stroke),u=parseFloat(o(`stroke-width`,r.strokeWidth,i?.strokeWidth))||0,d=parseFloat(r.opacity)||0;if(d<=0)return;s.save(),s.globalAlpha*=Math.min(1,d);let f=r.mixBlendMode;if((f===`multiply`||f===`screen`)&&(s.globalCompositeOperation=f),C(c)&&!c.startsWith(`url(`)&&(s.fillStyle=c,s.fill(t,r.fillRule===`evenodd`?`evenodd`:`nonzero`)),C(l)&&!l.startsWith(`url(`)&&u>0){s.strokeStyle=l,s.lineWidth=u,s.lineCap=o(`stroke-linecap`,r.strokeLinecap,i?.strokeLinecap)||`butt`,s.lineJoin=o(`stroke-linejoin`,r.strokeLinejoin,i?.strokeLinejoin)||`miter`;let n=parseFloat(e.getAttribute(`pathLength`)??``),a=n>0&&`getTotalLength`in e?e.getTotalLength()/n:1,c=r.strokeDasharray===`none`?[]:T(r.strokeDasharray.replace(/\s+(?=[\d.])/g,`,`)).map(e=>(parseFloat(e)||0)*a);c.length&&c.some(e=>e>0)&&(s.setLineDash(c),s.lineDashOffset=(parseFloat(r.strokeDashoffset)||0)*a),s.stroke(t),s.setLineDash([])}s.restore()},L=(e,t,n)=>{for(let r of e.children){let e=r.localName;if(j.has(e))continue;let i=getComputedStyle(r);if(i.display===`none`||i.visibility===`hidden`)continue;s.save();let a=r.transform?.baseVal?.consolidate?.();if(a){let e=a.matrix;s.transform(e.a,e.b,e.c,e.d,e.e,e.f)}if(e===`g`)L(r,t,n);else if(e===`use`){let e=r,i=e.href?.baseVal||e.getAttribute(`href`)||e.getAttribute(`xlink:href`)||``,a=i.startsWith(`#`)?document.getElementById(i.slice(1)):null;if(a){s.translate(e.x.baseVal.value,e.y.baseVal.value);let r=n??e;if(a.localName===`symbol`){let n=a,i=e.hasAttribute(`width`)?e.width.baseVal.value:t.w,o=e.hasAttribute(`height`)?e.height.baseVal.value:t.h,c=n.viewBox?.baseVal;c&&c.width>0&&c.height>0&&A(s,c,i,o,n.getAttribute(`preserveAspectRatio`)??void 0),L(n,{w:i,h:o},r)}else{let e=k(a);e?I(a,e,r):L(a,t,r)}}}else if(e===`svg`){let e=r,i=e.width.baseVal.value||t.w,a=e.height.baseVal.value||t.h;s.translate(e.x.baseVal.value,e.y.baseVal.value);let o=e.viewBox.baseVal;o&&o.width>0&&o.height>0&&A(s,o,i,a,e.getAttribute(`preserveAspectRatio`)??void 0),L(e,{w:i,h:a},n)}else{let e=k(r);e&&I(r,e,n)}s.restore()}},R=(e,t,n)=>{if(s.save(),s.translate(n.left,n.top),t.overflow!==`visible`){let e=new Path2D;e.rect(0,0,n.width,n.height),s.clip(e)}let r=e.viewBox?.baseVal;r&&r.width>0&&r.height>0&&A(s,r,n.width,n.height,e.getAttribute(`preserveAspectRatio`)??void 0),L(e,{w:n.width,h:n.height},null),s.restore()},z=(e,t)=>{let n=N(e.maskImage&&e.maskImage!==`none`?e.maskImage:e.webkitMaskImage??``);if(!n)return!1;let r=e.backgroundColor;if(!C(r))return!0;let i=(e.maskSize||e.webkitMaskSize||`auto`).split(/\s+/),a=(e.maskPosition||e.webkitMaskPosition||`0px 0px`).split(/\s+/),[o,c]=O(e.maskRepeat||e.webkitMaskRepeat),l=n.box.width/n.box.height,u=i[1]&&i[1]!==`auto`?E(i[1],t.height):0,d=i[0]&&i[0]!==`auto`?E(i[0],t.width):0;if(!d&&!u&&(u=t.height),d||=u*l,u||=d/l,d<=0||u<=0)return!0;let f=t.left+E(a[0],t.width-d),p=t.top+E(a[1]??a[0],t.height-u);s.save();let m=new Path2D;m.rect(t.left,t.top,t.width,t.height),s.clip(m);let h=0;for(let e=c?p-Math.ceil((p-t.top)/u)*u:p;e<t.bottom&&h<400;e+=u){for(let i=o?f-Math.ceil((f-t.left)/d)*d:f;i<t.right&&h<400;i+=d,h+=1){s.save(),s.translate(i,e),A(s,n.box,d,u,`none`);for(let e of n.shapes){let t=k(e);if(!t)continue;let n=e.getAttribute(`fill`),i=e.getAttribute(`stroke`);n!==`none`&&(s.fillStyle=r,s.fill(t)),i&&i!==`none`&&(s.strokeStyle=r,s.lineWidth=parseFloat(e.getAttribute(`stroke-width`)??`1`)||1,s.lineCap=e.getAttribute(`stroke-linecap`)||`butt`,s.lineJoin=e.getAttribute(`stroke-linejoin`)||`miter`,s.stroke(t))}if(s.restore(),!o)break}if(!c)break}return s.restore(),!0},B=e=>{let t=e.transform===`none`||/^matrix\(1, 0, 0, 1, [^,]+, [^)]+\)$/.test(e.transform);if(e.rotate===`none`&&e.scale===`none`&&t)return null;let n=new DOMMatrix;if(e.translate&&e.translate!==`none`){let[t=`0`,r=`0`]=e.translate.split(/\s+/);n.translateSelf(parseFloat(t)||0,parseFloat(r)||0)}if(e.rotate&&e.rotate!==`none`){let t=/(-?[\d.]+)(deg|turn|rad)$/.exec(e.rotate);if(t&&!/^[xy]\s/.test(e.rotate)){let e=parseFloat(t[1]);n.rotateSelf(t[2]===`turn`?e*360:t[2]===`rad`?e*180/Math.PI:e)}}if(e.scale&&e.scale!==`none`){let[t=`1`,r=t]=e.scale.split(/\s+/);n.scaleSelf(parseFloat(t)||1,parseFloat(r)||1)}if(e.transform!==`none`)try{n.multiplySelf(new DOMMatrix(e.transform))}catch{return null}if(n.isIdentity)return null;let[r=`0`,i=`0`]=e.transformOrigin.split(/\s+/);return{matrix:n,ox:parseFloat(r)||0,oy:parseFloat(i)||0}},V=e=>{if(e.classList.contains(`visually-hidden`)||e.classList.contains(`leads`)||e instanceof SVGElement&&!(e instanceof SVGSVGElement))return;let t=getComputedStyle(e);if(t.display===`none`||t.visibility===`hidden`&&!e.closest(`[data-unprinted]`))return;let n=e instanceof HTMLElement||e instanceof SVGSVGElement?B(t):null;if(!n){H(e,t);return}if(e instanceof SVGSVGElement){let r=e.getBoundingClientRect(),i=parseFloat(t.width),a=parseFloat(t.height);if(!(i>0&&a>0)||!p(r.top-a,r.bottom+a))return;let o=n.matrix,c=i/2-n.ox,l=a/2-n.oy,u=(r.left+r.right)/2-n.ox-(o.a*c+o.c*l+o.e),d=(r.top+r.bottom)/2-n.oy-(o.b*c+o.d*l+o.f);s.save(),s.translate(u+n.ox,d+n.oy),s.transform(o.a,o.b,o.c,o.d,o.e,o.f),s.translate(-(u+n.ox),-(d+n.oy)),R(e,t,new DOMRect(u,d,i,a)),s.restore();return}let r=e.getAttribute(`style`);e.setAttribute(`style`,(r??``)+`;transition:none!important;transform:none!important;rotate:none!important;scale:none!important;translate:none!important`);let i=t.rotate===`none`&&t.scale===`none`&&t.transform===`none`;if(i){let t=e.getBoundingClientRect(),r=t.left+n.ox,i=t.top+n.oy;s.save(),s.translate(r,i),s.transform(n.matrix.a,n.matrix.b,n.matrix.c,n.matrix.d,n.matrix.e,n.matrix.f),s.translate(-r,-i)}try{i&&H(e,t)}finally{i&&s.restore(),e.setAttribute(`style`,(r??``)+`;transition:none!important`),getComputedStyle(e).transform,r===null?e.removeAttribute(`style`):e.setAttribute(`style`,r)}i||H(e,t)},H=(e,r)=>{let i=e.getBoundingClientRect();if(e instanceof SVGSVGElement){i.width>0&&i.height>0&&p(i.top,i.bottom)&&R(e,r,i);return}let o=e.parentElement;if(o?.classList.contains(`lead__bar`)){let e=o.getBoundingClientRect(),t=(parseFloat(/([\d.]+)%\)$/.exec(r.clipPath)?.[1]??`0`)||0)/100,n=Math.max(e.left,i.left+i.width*t),a=Math.min(e.right,i.right);a>n&&i.height>0&&(s.fillStyle=r.backgroundColor,s.fillRect(n,i.top,a-n,i.height));return}if(r.clipPath===`inset(50%)`||r.overflow===`hidden`&&i.width<=1&&i.height<=1||i.top>a+n&&r.display!==`contents`)return;if(i.width>0&&i.height>0){h(r,i,!1),(r.maskImage&&r.maskImage!==`none`||(r.webkitMaskImage??`none`)!==`none`)&&z(r,i)||(C(r.backgroundColor)&&(s.fillStyle=r.backgroundColor,s.fillRect(i.left,i.top,i.width,i.height)),e.classList.contains(`patch`)?re(r,i):_(r,i)),h(r,i,!0);let t=/^(.+?) 0px 0px 0px ([\d.]+)px$/.exec(r.boxShadow);t&&`roundRect`in s&&(s.strokeStyle=t[1],s.lineWidth=parseFloat(t[2]),s.beginPath(),s.roundRect(i.left-s.lineWidth/2,i.top-s.lineWidth/2,i.width+s.lineWidth,i.height+s.lineWidth,Math.min(parseFloat(r.borderTopLeftRadius)||0,i.height/2+s.lineWidth)),s.stroke());for(let t of e.classList.contains(`inking`)?[]:[`::before`,`::after`]){let n=getComputedStyle(e,t);if(n.content===`none`||n.content===`normal`||n.visibility===`hidden`||parseFloat(n.opacity)===0||n.transform!==`none`||n.scale!==`none`||n.rotate!==`none`)continue;if(n.position!==`absolute`){t===`::before`&&ie(e,r,n,i);continue}let a=parseFloat(n.width),o=parseFloat(n.height),c=parseFloat(n.left),l=parseFloat(n.top);if(![a,o,c,l].every(Number.isFinite))continue;let u=n.boxSizing===`border-box`?[0,0]:[(parseFloat(n.paddingLeft)||0)+(parseFloat(n.paddingRight)||0)+(parseFloat(n.borderLeftWidth)||0)+(parseFloat(n.borderRightWidth)||0),(parseFloat(n.paddingTop)||0)+(parseFloat(n.paddingBottom)||0)+(parseFloat(n.borderTopWidth)||0)+(parseFloat(n.borderBottomWidth)||0)],d=i.left+e.clientLeft+c,f=i.top+e.clientTop+l,p=a+u[0],m=o+u[1];C(n.backgroundColor)&&(s.fillStyle=n.backgroundColor,s.fillRect(d,f,p,m)),v(n,d,f,p,m)}let n=getComputedStyle(e,`::after`);if(r.display===`flex`&&n.content!==`none`&&n.borderBottomStyle===`dotted`&&e.children.length>=2){let t=e.children[0],i=t.getClientRects()[0],a=e.children[e.children.length-1].getClientRects()[0],o=parseFloat(n.borderBottomWidth)||1,c=parseFloat(r.columnGap)||0;if(i&&a&&a.left-i.right>c*2+o){let e=getComputedStyle(t);s.font=P(e);let r=s.measureText(`Hg`),l=r.fontBoundingBoxAscent??r.actualBoundingBoxAscent,u=r.fontBoundingBoxDescent??r.actualBoundingBoxDescent,d=parseFloat(n.translate.split(` `)[1]??``)||0,f=i.top+(i.height-(l+u))/2+l+d-o/2;s.strokeStyle=n.borderBottomColor,s.lineWidth=o,s.setLineDash([o,o]),s.beginPath(),s.moveTo(i.right+c,f),s.lineTo(a.left-c,f),s.stroke(),s.setLineDash([])}}let a=parseFloat(r.outlineWidth)||0;if(a>0&&r.outlineStyle!==`none`&&r.outlineStyle!==`auto`){let e=(parseFloat(r.outlineOffset)||0)+a/2;s.strokeStyle=r.outlineColor,s.lineWidth=a,s.strokeRect(i.left-e,i.top-e,i.width+e*2,i.height+e*2)}if(v(r,i.left,i.top,i.width,i.height),e instanceof HTMLCanvasElement&&e.width>0&&e.height>0){try{s.drawImage(e,i.left,i.top,i.width,i.height)}catch{}return}}let c=e.classList.contains(`masthead__half`);if(c){let n=(parseFloat(r.getPropertyValue(`--mast-crease`))||50)/100,a=i.top+i.height*n;s.save(),s.beginPath(),e.classList.contains(`masthead__half--top`)?s.rect(0,i.top-i.height,t,a-(i.top-i.height)):s.rect(0,a,t,i.height*2),s.clip()}for(let t of e.childNodes)t instanceof Element?V(t):t instanceof Text&&F(t,r,e);c&&s.restore()},U=null,ee=new Map,te=(e,t,n,r)=>{let a=`${e}|${t}|${n}|${r}`,o=ee.get(a);if(o)return o;o=document.createElement(`canvas`),o.width=Math.max(1,Math.round(t*i)),o.height=Math.max(1,Math.round(n*i));let s=o.getContext(`2d`);return s.scale(o.width/t,o.height/n),s.fillStyle=e,s.beginPath(),s.arc(t/2,n/2,r,0,D),s.fill(),ee.set(a,o),o},ne=new Map,re=(e,t)=>{let n=!e.backgroundImage.includes(`radial-gradient`),r=[2,1,0].map(t=>({index:t,colour:e.getPropertyValue(`--p${t+1}`).trim()})).filter(e=>e.colour&&C(e.colour));if(r.length===0)return;let a=r.length===1,o=Math.ceil(t.width*i),c=Math.ceil(t.height*i);if(o<=0||c<=0)return;let l=s;if(!a){if(U??=document.createElement(`canvas`),(U.width<o||U.height<c)&&(U.width=Math.max(U.width,o),U.height=Math.max(U.height,c)),l=U.getContext(`2d`),!l)return;l.setTransform(1,0,0,1,0,0),l.globalCompositeOperation=`source-over`,l.clearRect(0,0,o,c),l.setTransform(i,0,0,i,-t.left*i,-t.top*i),l.globalCompositeOperation=e.getPropertyValue(`--overprint`).trim()===`screen`?`screen`:`multiply`}let u=n?[]:T(e.backgroundPosition),d=n?[]:T(e.backgroundSize),f=(parseFloat(e.getPropertyValue(`--r`))||1.25)+.2;for(let{index:e,colour:i}of r){if(n){l.fillStyle=i,l.fillRect(t.left,t.top,t.width,t.height);continue}let[r=`0px`,a=`0px`]=(u[e]??`0px 0px`).split(/\s+/),[o=`4px`,s=o]=(d[e]??`4px 4px`).split(/\s+/),c=E(o,t.width,4)||4,p=E(s,t.height,4)||4,m=te(i,c,p,f);ne.has(m)||ne.set(m,l.createPattern(m,`repeat`));let h=ne.get(m);h&&(h.setTransform(new DOMMatrix().translate(t.left+E(r,t.width-c),t.top+E(a,t.height-p)).scale(c/m.width,p/m.height)),l.fillStyle=h,l.fillRect(t.left,t.top,t.width,t.height))}a||s.drawImage(U,0,0,o,c,t.left,t.top,o/i,c/i)},ie=(e,t,n,r)=>{let i=/^"(.*)"$/s.exec(n.content)?.[1];if(!i?.trim()||e.children.length>0||(e.textContent??``).trim())return;s.font=P(n),f&&(s.letterSpacing=n.letterSpacing===`normal`?`0px`:n.letterSpacing),s.fillStyle=n.color,s.textBaseline=`alphabetic`;let a=s.measureText(`Hg`),o=a.fontBoundingBoxAscent??a.actualBoundingBoxAscent,c=a.fontBoundingBoxDescent??a.actualBoundingBoxDescent,l=r.left+e.clientLeft+(parseFloat(t.paddingLeft)||0),u=r.top+e.clientTop+(parseFloat(t.paddingTop)||0),d=e.clientHeight-(parseFloat(t.paddingTop)||0)-(parseFloat(t.paddingBottom)||0),p=/flex|grid/.test(t.display)&&t.alignItems===`center`,m=parseFloat(n.lineHeight)||(o+c)*1.2,h=p?u+(d-m)/2:u;s.fillText(n.textTransform===`uppercase`?i.toUpperCase():i,l,h+(m-(o+c))/2+o)};return s.save(),s.translate(0,-a),e.forEach(V),s.restore(),w(U,...ee.values()),r<=0?{canvas:o,period:n}:(s.fillStyle=l,s.fillRect(0,n,t,r),s.strokeStyle=u,s.lineWidth=1,s.setLineDash([6,6]),s.beginPath(),s.moveTo(0,n+r/2),s.lineTo(t,n+r/2),s.stroke(),s.setLineDash([]),{canvas:o,period:n+r})}var F=`#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aWeb;
uniform mat4 uView;
out vec3 vNormal;
out vec2 vWeb;
out vec3 vPlace;
void main() {
  vNormal = aNormal;
  vWeb = aWeb;
  vPlace = aPosition;
  gl_Position = uView * vec4(aPosition, 1.0);
}`,I=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vWeb;
in vec3 vPlace;
uniform sampler2D uPlate;
uniform int uKind;        // 0 paper, 1 roller, 2 frame, 3 floor
uniform float uCopies;    // how many pages the plate carries, one above another
uniform float uOffset;    // where the web is, in copies
uniform float uOld;       // with two pages on the plate: the copy, counted down the web, that is the old page
uniform float uSmear;     // how far the paper moves in one exposure, in copies
uniform float uSoft;      // how much each reading of the plate is softened, in mip levels
uniform float uInk;       // 0 before the plate is ready, 1 when it prints at full strength
uniform float uFlat;      // 0 beside the press, 1 facing the paper
uniform float uDepth;     // where the machine fades into the room
uniform float uReach;     // the distance that counts as far, for focus
uniform float uSpin;      // how far the rollers have turned
uniform float uLoose;     // 1 for a copy cut from the web, whose back may be seen: it is bare paper
uniform vec3 uPaper;
uniform vec3 uRoom;
uniform vec3 uEye;
uniform vec3 uLamp;       // the pool of light over the machine: x, z, and its radius
out vec4 colour;

const vec3 LIGHT = normalize(vec3(0.3, 0.8, 0.52));

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(uEye - vPlace);
  float away = smoothstep(uDepth * 0.5, uDepth, -vPlace.z) * (1.0 - uFlat);
  vec2 fromLamp = (vPlace.xz - uLamp.xy) / uLamp.z;
  float pool = mix(0.2 + 0.8 * exp(-dot(fromLamp, fromLamp)), 1.0, uFlat);
  vec3 shade;

  if (uKind == 0) {
    // Sixteen readings along the web, spread over the distance it moved in one exposure.
    // A little noise hides the steps between them.
    float jitter = grain(gl_FragCoord.xy) - 0.5;
    vec3 sum = vec3(0.0);
    for (int tap = 0; tap < 16; tap++) {
      float along = (float(tap) + 0.5 + jitter) / 16.0 - 0.5;
      float copy = vWeb.y + uOffset + along * uSmear;
      // One page: it repeats down the web. Two: every copy is the new page, in the upper half of
      // the plate, but for the one being left, which is in the lower half. More than two: the whole
      // paper, a page to a copy, in order up the web, so the next page is the next one to come down.
      float down = uCopies < 1.5 ? copy
        : uCopies > 2.5 ? (mod(-floor(copy), uCopies) + fract(copy)) / uCopies
        : (floor(copy) == uOld ? 0.5 + fract(copy) * 0.5 : fract(copy) * 0.5);
      sum += texture(uPlate, vec2(vWeb.x, down), uSoft).rgb;
    }
    vec3 printed = mix(uPaper, sum / 16.0, uInk);
    // The back of a loose sheet has nothing printed on it. It is lit from its own side, and is
    // in the shade of the sheet.
    if (uLoose > 0.5 && dot(normal, toEye) < 0.0) {
      printed = uPaper * 0.7;
      normal = -normal;
    }
    float lit = 0.34 + 0.66 * clamp(dot(normal, LIGHT), 0.0, 1.0);
    float sheen = pow(clamp(dot(normal, normalize(LIGHT + toEye)), 0.0, 1.0), 36.0) * 0.16;
    shade = printed * mix(lit * pool, 1.0, uFlat) + sheen * pool * (1.0 - uFlat);
  } else if (uKind == 1) {
    // Polished steel. It shows the room: two long lamps overhead, the dark, and the pale paper.
    vec3 seen = reflect(-toEye, normal);
    float lamps = smoothstep(0.5, 0.82, seen.y) * (0.55 + 0.45 * smoothstep(0.25, -0.25, abs(seen.x) - 0.45));
    lamps += 0.3 * smoothstep(0.07, 0.0, abs(seen.y - 0.28));
    float below = smoothstep(0.15, -0.7, seen.y) * 0.2;
    float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 3.0);
    float brushed = (grain(vec2(floor(vPlace.x * 0.8), 7.0)) - 0.5) * 0.045;
    // One faint seam along each roller shows that it is turning.
    float round = fract(atan(normal.y, normal.z) / 6.2831853 + uSpin);
    float seam = smoothstep(0.012, 0.0, abs(round - 0.5)) * 0.1 * (1.0 - abs(normal.x));
    shade = vec3(0.04, 0.04, 0.043) + lamps * vec3(1.0, 0.95, 0.88) * 0.9 + below * uPaper + edge * 0.1 + brushed - seam;
    shade *= 0.35 + 0.65 * pool;
  } else if (uKind == 2) {
    float lit = 0.55 + 0.45 * clamp(dot(normal, LIGHT), 0.0, 1.0);
    shade = vec3(0.085, 0.08, 0.076) * lit * (0.7 + 0.6 * vWeb.y) * (0.3 + 0.7 * pool);
  } else {
    // The floor: dark, with the lamp's pool on it.
    shade = uRoom * 1.3 + vec3(0.07, 0.062, 0.052) * exp(-dot(fromLamp, fromLamp) * 0.7);
    away = max(away, smoothstep(uDepth * 0.6, uDepth * 1.4, length(vPlace.xz)) * (1.0 - uFlat));
  }
  // The alpha carries how far away this is, for the camera's focus.
  colour = vec4(mix(shade, uRoom, away), clamp(length(uEye - vPlace) / uReach, 0.0, 1.0));
}`,L=`#version 300 es
in vec2 aCorner;
void main() {
  gl_Position = vec4(aCorner, 0.0, 1.0);
}`,R=`#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uSize;
uniform float uFocus;     // the distance in focus, as the scene's alpha measures it
uniform float uAperture;  // how quickly things leave focus, in pixels
uniform float uFlat;
uniform float uTime;
out vec4 colour;

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  vec4 sharp = texelFetch(uScene, here, 0);
  if (uFlat >= 1.0) {
    colour = vec4(sharp.rgb, 1.0);
    return;
  }
  float look = 1.0 - uFlat;
  float blur = min(abs(sharp.a - uFocus) * uAperture, 18.0) * look;
  vec3 sum = sharp.rgb;
  float count = 1.0;
  if (blur > 0.6) {
    // Twenty readings on a spiral: the disc a lens makes of a point that is out of focus.
    float turn = grain(gl_FragCoord.xy) * 6.2831853;
    for (int tap = 1; tap <= 20; tap++) {
      float radius = sqrt(float(tap) / 20.0) * blur;
      float angle = float(tap) * 2.3999632 + turn;
      sum += texture(uScene, (gl_FragCoord.xy + radius * vec2(cos(angle), sin(angle))) / uSize).rgb;
      count += 1.0;
    }
  }
  vec3 seen = sum / count;
  // The look of film: corners fall away, the blacks are a little cold and the lights a little warm, and there is grain.
  vec2 centre = gl_FragCoord.xy / uSize - 0.5;
  float corner = 1.0 - smoothstep(0.35, 0.95, length(centre * vec2(1.0, 0.85))) * 0.75 * look;
  vec3 graded = mix(seen, seen * seen * (3.0 - 2.0 * seen), 0.35 * look);
  graded *= mix(vec3(1.0), mix(vec3(0.92, 0.98, 1.06), vec3(1.05, 1.0, 0.93), dot(seen, vec3(0.333))), look);
  graded += (grain(gl_FragCoord.xy + uTime) - 0.5) * 0.05 * look;
  colour = vec4(graded * corner, 1.0);
}`,z=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],B=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],V=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},H=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function U(e,t,n,r,i,a,o){let s=V(z(e,t)),c=V(B([0,1,0],s)),l=B(s,c),u=[c[0]*Math.cos(n)+l[0]*Math.sin(n),c[1]*Math.cos(n)+l[1]*Math.sin(n),c[2]*Math.cos(n)+l[2]*Math.sin(n)],d=B(s,u),f=1/Math.tan(r/2),p=(o+a)/(a-o),m=2*o*a/(a-o),h=[u[0],d[0],s[0],u[1],d[1],s[1],u[2],d[2],s[2],-H(u,e),-H(d,e),-H(s,e)],g=new Float32Array(16);for(let e=0;e<4;e+=1){let t=h[e*3],n=h[e*3+1],r=h[e*3+2];g[e*4]=f/i*t,g[e*4+1]=f*n,g[e*4+2]=p*r+(e===3?m:0),g[e*4+3]=-r}return g}var ee=(e,t)=>U(t.eye,t.target,t.roll,t.fov,e.width/e.height,e.facing*.02,e.facing*14);function te(e,t,n,r,i=0){let a=t*.2,o=Math.max(34,t*.075),s=Math.min(t,e*1.3),c=s*4,l=s*2.5,u=-n/2-a,d=n/2+a,f=d+o,p=[],m=[],h=(e,t,n,r,i,a,o,s)=>p.push(e,t,n,r,i,a,o,s),g=0,_=e=>{m.push({kind:e,first:g,count:p.length/8-g}),g=p.length/8},v=[],y=o*Math.PI/2,b=-a/r,x=b-(y+l-o*2)/r,S=s*4;v.push({y:f+o+S,z:-l,ny:0,nz:1,along:x-(y+S)/r});for(let e=0;e<=16;e+=1){let t=Math.PI+Math.PI/2*(e/16);v.push({y:f+o+o*Math.sin(t),z:-l+o+o*Math.cos(t),ny:-Math.sin(t),nz:-Math.cos(t),along:x-y*(1-e/16)/r})}for(let e=0;e<=16;e+=1){let t=Math.PI/2*(1-e/16);v.push({y:d+o*Math.sin(t),z:-o+o*Math.cos(t),ny:Math.sin(t),nz:Math.cos(t),along:b-y*(1-e/16)/r})}let C=(n+a)/r,w=u,T,E=0;if(i>0){E=i*r-n-a*2-y*2;let e=E+o*2;for(let e=0;e<=16;e+=1){let t=Math.PI/2*(e/16);v.push({y:u-o*Math.sin(t),z:o-o*Math.cos(t),ny:Math.sin(t),nz:Math.cos(t),along:C+e/16*y/r})}for(let e=0;e<=16;e+=1){let t=Math.PI/2*(1-e/16);v.push({y:u-o*2+o*Math.sin(t),z:o+E+o*Math.cos(t),ny:Math.sin(t),nz:Math.cos(t),along:C+(y+E+e/16*y)/r})}w=u-o*2-a*2-n;let s=C+(y*2+E+a*2+n)/r;for(let t=0;t<=16;t+=1){let n=t/16*-(Math.PI/2);v.push({y:w+o*Math.sin(n),z:e-o+o*Math.cos(n),ny:Math.sin(n),nz:Math.cos(n),along:s+t/16*y/r})}v.push({y:w-o,z:e-t*1.2,ny:-1,nz:0,along:s+(y+t*1.2-o)/r}),T={y:u-o*2-a-n/2,z:e,copies:i}}else{for(let e=0;e<=16;e+=1){let t=e/16*-(Math.PI/2);v.push({y:u+o*Math.sin(t),z:-o+o*Math.cos(t),ny:Math.sin(t),nz:Math.cos(t),along:C+e/16*y/r})}v.push({y:u-o,z:-t*1.2,ny:-1,nz:0,along:C+(y+t*1.2-o)/r})}for(let t of v)h(-e/2,t.y,t.z,0,t.ny,t.nz,0,t.along),h(e/2,t.y,t.z,0,t.ny,t.nz,1,t.along);_(0);let D=e/2+Math.max(40,e*.09),O=(e,t,n)=>{for(let r=0;r<=40;r+=1){let i=r/40*Math.PI*2,a=Math.sin(i),o=Math.cos(i);h(-D,e+n*a,t+n*o,0,a,o,0,0),h(D,e+n*a,t+n*o,0,a,o,1,0)}_(1);for(let r of[-1,1]){for(let i=0;i<=20;i+=1)for(let a of[i,40-i]){let i=a/40*Math.PI*2;h(r*D,e+n*Math.sin(i),t+n*Math.cos(i),r,0,0,0,0)}_(1)}};O(d,-o,o-1.5),T?(O(u,o,o-1.5),O(u-o*2,o+E,o-1.5),O(w,T.z-o,o-1.5),O(u-o*2.62,o+E*.5,o*.6)):O(u,-o,o-1.5),O(f+o,-l+o,o-1.5),O(f-o*.62,-l*.36,o*.6),O(f-o*.62,-l*.68,o*.6);let k=(e,t,n,r,i=2)=>{e.forEach(([e,i,a],o)=>h(e,i,a,t,n,r,o<2?0:1,o%2)),_(i)},A=Math.max(60,e*.12),j=w-o*3;for(let e of[-1,1]){let t=e*D,n=e*(D+A),r=f+o+S;T&&k([[t,j,T.z-o*.2],[t,u-o*1.3,T.z-o*.2],[t,j,-o*.2],[t,u-o*1.3,-o*.2]],-e,0,0),k([[t,j,-o*.2],[t,f-o*.3,-o*.2],[t,j,-c],[t,f-o*.3,-c]],-e,0,0),k([[t,j,-l+o*2.4],[t,r,-l+o*2.4],[n,j,-l+o*2.4],[n,r,-l+o*2.4]],0,0,1),k([[t,j,-l+o*2.4],[t,r,-l+o*2.4],[t,j,-l-o*2],[t,r,-l-o*2]],-e,0,0)}let M=c*3;return k([[-M,j,M],[M,j,M],[-M,j,-M],[M,j,-M]],0,1,0,3),{data:new Float32Array(p),parts:m,depth:c,over:a,dims:{unit:s,deck:f,far:l,radius:o,second:T}}}function ne(e){let t=document.createElement(`canvas`).getContext(`2d`);t.fillStyle=e,t.fillRect(0,0,1,1);let[n,r,i]=t.getImageData(0,0,1,1).data;return[n/255,r/255,i/255]}var re=24;function ie(e=!1,t,n=0){let r=document.createElement(`canvas`),i=r.getContext(`webgl2`,{antialias:!1,alpha:!1,powerPreference:`high-performance`});if(!i)return null;let a=window.innerWidth,o=t??window.innerHeight,s=Math.min(2,window.devicePixelRatio||1),c=e?o*2:o,l=c+40;r.className=`press`,r.setAttribute(`aria-hidden`,`true`),r.width=Math.round(a*s),r.height=Math.round(o*s),r.style.width=`${a}px`,r.style.height=`${o}px`;let u=(e,t)=>{let n=i.createProgram();for(let[r,a]of[[i.VERTEX_SHADER,e],[i.FRAGMENT_SHADER,t]]){let e=i.createShader(r);i.shaderSource(e,a),i.compileShader(e),i.attachShader(n,e)}if(i.linkProgram(n),!i.getProgramParameter(n,i.LINK_STATUS))return console.warn(`The press could not be built.`,i.getProgramInfoLog(n)),null;let r=new Map;return{program:n,at(e){return r.has(e)||r.set(e,i.getUniformLocation(n,e)),r.get(e)??null}}},d=u(F,I),f=u(L,R);if(!d||!f)return null;let p=te(a,o,c,l,n),m=i.createVertexArray();i.bindVertexArray(m),i.bindBuffer(i.ARRAY_BUFFER,i.createBuffer()),i.bufferData(i.ARRAY_BUFFER,p.data,i.STATIC_DRAW);let h=(e,t,n)=>{let r=i.getAttribLocation(d.program,e);r<0||(i.enableVertexAttribArray(r),i.vertexAttribPointer(r,t,i.FLOAT,!1,32,n))};h(`aPosition`,3,0),h(`aNormal`,3,12),h(`aWeb`,2,24);let g=new Float32Array(496),_=i.createVertexArray();i.bindVertexArray(_);let v=i.createBuffer();i.bindBuffer(i.ARRAY_BUFFER,v),i.bufferData(i.ARRAY_BUFFER,g.byteLength,i.DYNAMIC_DRAW),h(`aPosition`,3,0),h(`aNormal`,3,12),h(`aWeb`,2,24);let y=(e,t)=>{let n=0,r=(e,t,r,i,a,o,s)=>{g.set([e,t,r,0,i,a,o,s/l],n),n+=8},o=c/2,s=(e,t,n,i)=>{r(-a/2,e,0,0,1,0,n),r(a/2,e,0,0,1,1,n),r(-a/2,t,0,0,1,0,i),r(a/2,t,0,0,1,1,i)};s(o,0,0,o),s(o+p.over,o+p.over*e,-p.over,-p.over*e),s(-o-40-p.over*e,-o-p.over,c+40+p.over*e,c+p.over);let u=0,d=0,f=o/re;for(let e=0;e<=re;e+=1){let n=e/re,i=t*(.9+.2*n);if(e>0){let e=t*(.9+.2*(n-.5/re));u-=f*Math.cos(e),d-=f*Math.sin(e)}r(-a/2,u,d,-Math.sin(i),Math.cos(i),0,o+o*n),r(a/2,u,d,-Math.sin(i),Math.cos(i),1,o+o*n)}i.bindBuffer(i.ARRAY_BUFFER,v),i.bufferSubData(i.ARRAY_BUFFER,0,g)},b=i.createVertexArray();i.bindVertexArray(b),i.bindBuffer(i.ARRAY_BUFFER,i.createBuffer()),i.bufferData(i.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),i.STATIC_DRAW);let x=i.getAttribLocation(f.program,`aCorner`);i.enableVertexAttribArray(x),i.vertexAttribPointer(x,2,i.FLOAT,!1,0,0);let S=i.createTexture();i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,S),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,r.width,r.height,0,i.RGBA,i.UNSIGNED_BYTE,null),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE);let C=i.createRenderbuffer();i.bindRenderbuffer(i.RENDERBUFFER,C),i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_COMPONENT24,r.width,r.height);let w=i.createFramebuffer();if(i.bindFramebuffer(i.FRAMEBUFFER,w),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,S,0),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,C),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)return null;let T=ne(getComputedStyle(document.documentElement).getPropertyValue(`--paper`).trim()||`#F5F5F0`),E=[.05,.047,.045],D=30*Math.PI/180,O=o/2/Math.tan(D/2),k=O*5,A=i.createTexture();i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,A),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,new Uint8Array([...T.map(e=>Math.round(e*255)),255]));let j=1,M=1,N=i.getParameter(i.MAX_TEXTURE_SIZE),P=new WeakMap,B=new Set;return{canvas:r,width:a,height:o,gap:40,copy:c,machine:p.dims,fov:D,facing:O,plateScale:(e,t=4096)=>{let n=Math.min(t,N);return Math.min(s,n/a,n/(e*l))},mount(e,t){j=t,M=e.height,i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,A),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,e),i.generateMipmap(i.TEXTURE_2D),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR_MIPMAP_LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.REPEAT);let n=i.getExtension(`EXT_texture_filter_anisotropic`);n&&i.texParameterf(i.TEXTURE_2D,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,i.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))},patch(e,t,n){i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,A);let r=e,a=P.get(e);a||(a=[document.createElement(`canvas`),document.createElement(`canvas`)],a.forEach(e=>B.add(e)),P.set(e,a));for(let o=0;o<3;o+=1){if(o>0){let t=a[o-1],n=Math.max(1,e.width>>o),i=Math.max(1,e.height>>o);t.width!==n&&(t.width=n),t.height!==i&&(t.height=i);let s=t.getContext(`2d`);s.globalCompositeOperation=`copy`,s.drawImage(r,0,0,n,i),r=t}i.texSubImage2D(i.TEXTURE_2D,o,t>>o,n>>o,i.RGBA,i.UNSIGNED_BYTE,r)}},render(e){i.bindFramebuffer(i.FRAMEBUFFER,w),i.viewport(0,0,r.width,r.height),i.enable(i.DEPTH_TEST),i.clearColor(E[0],E[1],E[2],1),i.clear(i.COLOR_BUFFER_BIT|i.DEPTH_BUFFER_BIT),i.useProgram(d.program),i.bindVertexArray(m),i.uniformMatrix4fv(d.at(`uView`),!1,ee({width:a,height:o,facing:O},e)),i.uniform3fv(d.at(`uEye`),e.eye),i.uniform3fv(d.at(`uPaper`),T),i.uniform3fv(d.at(`uRoom`),E),i.uniform3f(d.at(`uLamp`),0,-p.dims.unit*.5+(e.lamp??0),p.dims.unit*2.2),i.uniform1f(d.at(`uDepth`),p.depth),i.uniform1f(d.at(`uReach`),k),i.uniform1f(d.at(`uFlat`),e.light??e.flat),i.uniform1f(d.at(`uCopies`),j),i.uniform1f(d.at(`uOffset`),j>1?e.offset:e.offset%1),i.uniform1f(d.at(`uOld`),e.old??-1);let t=e.speed*e.shutter;i.uniform1f(d.at(`uSmear`),t);let n=t/16/j*M;i.uniform1f(d.at(`uSoft`),n>1?Math.log2(n)*.6:0),i.uniform1f(d.at(`uInk`),e.ink),i.uniform1f(d.at(`uSpin`),e.time*4e-4*e.speed),i.uniform1i(d.at(`uPlate`),0),i.uniform1f(d.at(`uLoose`),0);for(let t of p.parts)(e.cut===void 0||t.kind!==0)&&(i.uniform1i(d.at(`uKind`),t.kind),i.drawArrays(i.TRIANGLE_STRIP,t.first,t.count));e.cut!==void 0&&(y(e.cut,e.fold??0),i.bindVertexArray(_),i.uniform1i(d.at(`uKind`),0),i.uniform1f(d.at(`uLoose`),1),i.drawArrays(i.TRIANGLE_STRIP,0,4),i.drawArrays(i.TRIANGLE_STRIP,4,4),i.drawArrays(i.TRIANGLE_STRIP,8,4),i.drawArrays(i.TRIANGLE_STRIP,12,50)),i.bindFramebuffer(i.FRAMEBUFFER,null),i.disable(i.DEPTH_TEST),i.useProgram(f.program),i.bindVertexArray(b),i.uniform1i(f.at(`uScene`),1),i.uniform2f(f.at(`uSize`),r.width,r.height),i.uniform1f(f.at(`uFocus`),Math.min(1,Math.hypot(...z(e.eye,e.focus))/k)),i.uniform1f(f.at(`uAperture`),e.aperture*s),i.uniform1f(f.at(`uFlat`),e.flat),i.uniform1f(f.at(`uTime`),e.time%1e3*.37),i.drawArrays(i.TRIANGLES,0,3)},destroy(){r.remove();for(let e of B)e.width=0,e.height=0;B.clear(),i.getExtension(`WEBGL_lose_context`)?.loseContext(),r.width=0,r.height=0}}}

// Exact camera & timing constants from thefold.news opening.ts
const INTRO_DURATION = 3600;
const INTRO_CRUISE = 0.3;
const INTRO_SPEED = 4.5;
const INTRO_SHUTTER = 0.027;
const INTRO_SETTLE = 0.86;
const INTRO_SAFETY_TIMEOUT = 8000;
const toRad = (deg) => (deg * Math.PI) / 180;
const smootherstep = (v) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

function catmullRom(p0, p1, p2, p3, t) {
  return (
    0.5 *
    (2 * p1 +
      (p2 - p0) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
      (3 * p1 - p0 - 3 * p2 + p3) * t * t * t)
  );
}

function sampleCamera(keys, u) {
  let idx = keys.findIndex((k, i) => i < keys.length - 1 && u <= keys[i + 1].at);
  if (idx < 0) idx = keys.length - 2;
  const p0 = keys[Math.max(0, idx - 1)];
  const p1 = keys[idx];
  const p2 = keys[idx + 1];
  const p3 = keys[Math.min(keys.length - 1, idx + 2)];
  const t = (u - p1.at) / (p2.at - p1.at);
  const vec = (fn) => [0, 1, 2].map((i) => catmullRom(fn(p0)[i], fn(p1)[i], fn(p2)[i], fn(p3)[i], t));
  return {
    eye: vec((k) => k.eye),
    target: vec((k) => k.target),
    fov: catmullRom(p0.fov, p1.fov, p2.fov, p3.fov, t),
    roll: catmullRom(p0.roll, p1.roll, p2.roll, p3.roll, t),
  };
}

let hasRunIntro = false;

/**
 * Runs the exact thefold.news 3D WebGL2 printing-press intro over the hero.
 * Calls onComplete({ played }) when the press finishes fading out (or immediately if skipped/unavailable).
 */
export function startPressIntro(heroEl, { onComplete, onStatus } = {}) {
  if (!heroEl || hasRunIntro) {
    clearPressAttributes();
    onComplete?.({ played: false });
    return () => {};
  }
  hasRunIntro = true;

  const params = new URLSearchParams(window.location.search);
  const atParam = params.has('at') ? Math.min(1, Math.max(0, Number(params.get('at')) || 0)) : null;
  const forceIntro = params.has('intro') || atParam !== null;

  const coverOpacity = document.documentElement.hasAttribute('data-press')
    ? Number(getComputedStyle(document.body, '::before').opacity)
    : 1;
  const coverAlreadyGone = coverOpacity < 0.5;

  const press =
    motionEnabled() && !coverAlreadyGone && (forceIntro || window.scrollY <= 4)
      ? ie(true)
      : null;

  if (!press) {
    clearPressAttributes();
    onComplete?.({ played: false });
    return () => {};
  }

  const { width: d, height: f, facing: p } = press;
  const { unit: m, deck: h, far: g } = press.machine;
  const aspect = Math.min(1, d / f);
  const halfH = f / 2;

  // Exact unfolded camera spline from thefold.news opening.ts (when s === true)
  const keys = [
    { at: 0, eye: [d * 0.15, h + m * 0.12, -g * 0.06], target: [-d * 0.05, h + m * 0.05, -g * 0.85], fov: toRad(56), roll: -0.1 },
    { at: 0.46, eye: [d * (0.55 + 0.35 * aspect), h + m * 0.7, m * (1.9 - 0.3 * aspect)], target: [0, h * 0.55, -g * 0.25], fov: toRad(42), roll: 0.045 },
    { at: 0.8, eye: [d * 0.22, halfH + f * 0.3, p * 1.12], target: [0, halfH + f * 0.04, 0], fov: toRad(32), roll: 0 },
    { at: 1, eye: [0, halfH, p], target: [0, halfH, 0], fov: press.fov, roll: 0 },
  ];

  let alive = true;
  let rafId = 0;
  let startTime = 0;
  let statusTimer = 0;
  const totalSec = INTRO_DURATION / 1000;
  const cruiseDist = INTRO_SPEED * 0.7 * totalSec;

  const mountPageTexture = () => {
    const scale = press.plateScale(1);
    const tex = document.createElement('canvas');
    tex.width = Math.round(d * scale);
    tex.height = Math.round((f * 2 + press.gap) * scale);
    const ctx = tex.getContext('2d');
    const heroStyles = getComputedStyle(heroEl);
    const paper = heroStyles.getPropertyValue('--paper').trim() || '#101010';
    const ink = heroStyles.getPropertyValue('--ink').trim() || '#F5F5F0';

    // Top half: snapshot the visible hero sheet
    const topSnap = P([heroEl], d, f, 0, scale);
    ctx.drawImage(topSnap.canvas, 0, 0);
    w(topSnap.canvas);

    // Lower half: continuation of the printed sheet
    const lowerSnap = P([heroEl], d, f, 0, scale, f).canvas;
    ctx.drawImage(lowerSnap, 0, Math.round(f * scale));
    w(lowerSnap);

    // Perforation / cut gap between copies on the web roll
    ctx.fillStyle = paper;
    ctx.fillRect(0, f * 2 * scale, tex.width, press.gap * scale);
    ctx.strokeStyle = ink;
    ctx.lineWidth = scale;
    ctx.setLineDash([6 * scale, 6 * scale]);
    ctx.beginPath();
    ctx.moveTo(0, (f * 2 + press.gap / 2) * scale);
    ctx.lineTo(tex.width, (f * 2 + press.gap / 2) * scale);
    ctx.stroke();

    press.mount(tex, 1);
    w(tex);
  };

  const renderAt = (elapsed, now) => {
    const progress = Math.min(1, elapsed / INTRO_DURATION);
    const decel = Math.max(0, (progress - INTRO_CRUISE) / 0.7);
    const offset =
      progress < INTRO_CRUISE
        ? cruiseDist / 3 + INTRO_SPEED * (INTRO_CRUISE - progress) * totalSec
        : (cruiseDist / 3) * (1 - decel) ** 3;
    const speed = progress < INTRO_CRUISE ? INTRO_SPEED : INTRO_SPEED * (1 - decel) ** 2;
    const camU = 1 - (1 - Math.min(1, progress / INTRO_SETTLE)) ** 1.5;
    const cam = sampleCamera(keys, camU);
    const flat = smootherstep((camU - 0.74) / 0.26);
    const shakeAmp = m * 0.003 * (speed / INTRO_SPEED) * (1 - flat);
    const shake = [Math.sin(now * 0.067) * shakeAmp, Math.sin(now * 0.089 + 1.3) * shakeAmp, 0];
    const focusT = smootherstep(camU / 0.8);

    press.render({
      eye: [cam.eye[0] + shake[0], cam.eye[1] + shake[1], cam.eye[2]],
      target: [cam.target[0] + shake[0] * 0.4, cam.target[1] + shake[1] * 0.4, cam.target[2]],
      roll: cam.roll,
      fov: cam.fov,
      offset,
      speed,
      shutter: INTRO_SHUTTER,
      ink: 1,
      flat,
      focus: [0, h * (1 - focusT), -g * 0.3 * (1 - focusT)],
      aperture: 60,
      time: now,
    });

    if (onStatus) {
      const copiesPerHour = Math.round(speed * 36) * 100;
      const text =
        copiesPerHour > 0
          ? `Press running, ${copiesPerHour.toLocaleString('en-GB')} copies an hour`
          : 'Press slowing';
      onStatus(text);
    }
  };

  const blockedKeys = new Set([' ', 'Spacebar', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);
  const startWidth = window.innerWidth;

  const blockScroll = (e) => {
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();
  };

  const finish = () => {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(rafId);
    window.clearTimeout(safetyTimer);
    window.removeEventListener('wheel', blockScroll, true);
    window.removeEventListener('touchmove', blockScroll, true);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
    clearPressAttributes();

    if (startTime) {
      const fadeMs = getCssMs('--t-snap', heroEl) || 120;
      press.canvas
        .animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: fadeMs,
          easing: 'linear',
          fill: 'forwards',
        })
        .finished.finally(() => press.destroy());
      onStatus?.('This copy is yours. Unfold to read');
      statusTimer = window.setTimeout(() => onStatus?.(''), 2400);
      onComplete?.({ played: true });
    } else {
      press.destroy();
      onStatus?.('');
      onComplete?.({ played: false });
    }
  };

  const onResize = () => {
    if (window.innerWidth !== startWidth) finish();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      finish();
    } else if (
      blockedKeys.has(e.key) &&
      !e.target?.closest?.('input, textarea, select, button, a, [contenteditable]')
    ) {
      e.preventDefault();
    }
  };

  const tick = (now) => {
    const elapsed = now - startTime;
    renderAt(elapsed, now);
    if (elapsed >= INTRO_DURATION) {
      finish();
    } else {
      rafId = requestAnimationFrame(tick);
    }
  };

  const begin = () => {
    if (!alive) return;
    const stillCovered =
      atParam !== null ||
      !document.documentElement.hasAttribute('data-press') ||
      Number(getComputedStyle(document.body, '::before').opacity) >= 0.5;
    if (!stillCovered) {
      finish();
      return;
    }
    try {
      mountPageTexture();
    } catch {
      finish();
      return;
    }
    document.body.append(press.canvas);
    document.documentElement.setAttribute('data-press', 'run');
    startTime = performance.now();
    renderAt(atParam === null ? 0 : atParam * INTRO_DURATION, startTime);
    if (atParam === null) {
      rafId = requestAnimationFrame(tick);
    }
  };

  if (atParam === null) {
    window.addEventListener('wheel', blockScroll, { passive: false, capture: true });
    window.addEventListener('touchmove', blockScroll, { passive: false, capture: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
  }

  const safetyTimer = window.setTimeout(() => {
    if (!startTime && atParam === null) finish();
  }, INTRO_SAFETY_TIMEOUT);

  const waitFrames = (n, cb) => requestAnimationFrame(() => (n > 1 ? waitFrames(n - 1, cb) : cb()));
  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  fontsReady.then(() => waitFrames(3, begin));

  return () => {
    window.clearTimeout(statusTimer);
    if (alive) {
      alive = false;
      cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      window.removeEventListener('wheel', blockScroll, true);
      window.removeEventListener('touchmove', blockScroll, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      press.destroy();
      // Allow React StrictMode's dev remount to run the intro cleanly
      if (!startTime) {
        hasRunIntro = false;
      } else {
        clearPressAttributes();
      }
    }
  };
}
