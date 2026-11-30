import { useEffect, useRef } from 'react'

// Живой фон сайта: стеклянная капля (WebGL — рисует видеокарта).
// Раз в 30 секунд капля набирается сверху, падает, по фону идут волны и цвет фона меняется.
// Если видеокарта не умеет WebGL — показываем запасной фон (цветные пятна .aurora).
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;
uniform vec2 uRes;uniform float uT,uImpT,uDay;uniform vec2 uImp;
uniform vec3 uA0,uA1,uA2,uB0,uB1,uB2;uniform vec4 uDrop,uSpl;
float caus(vec2 p,float t){p*=5.5;float w=sin(p.x+t)+sin(p.y*1.3-t*.8)+sin((p.x+p.y)*.7+t*.6)+sin(length(p-vec2(3.,2.))*1.2-t);return pow(1.-abs(sin(w*1.4)),7.);}
vec3 pal(vec2 uv,vec3 c0,vec3 c1,vec3 c2){float g=uv.x*.55+uv.y*.45+.08*sin(uT*.1+uv.y*3.);vec3 c=mix(c0,c1,smoothstep(0.,.75,g));return mix(c,c2,smoothstep(.45,1.1,g+.12*sin(uT*.07+uv.x*4.)));}
float wave(vec2 uv){float a=uRes.x/uRes.y;vec2 p=vec2(uv.x*a,uv.y),ip=vec2(uImp.x*a,uImp.y);float age=uT-uImpT,d=length(p-ip),r=age*.3,w=0.;
 for(int k=0;k<4;k++){float x=d-(r-float(k)*.055);w+=sin(x*75.)*exp(-x*x*500.)*(1.-float(k)*.22);}return w*exp(-age*.75)*smoothstep(0.,.05,age);}
vec3 scene(vec2 uv){float a=uRes.x/uRes.y;vec2 p=vec2(uv.x*a,uv.y),ip=vec2(uImp.x*a,uImp.y);float age=uT-uImpT,d=length(p-ip),r=age*.3;
 float w=wave(uv);vec2 dir=normalize(p-ip+1e-5);vec2 q=uv+dir*w*.007*vec2(1./a,1.);
 vec3 c=mix(pal(q,uA0,uA1,uA2),pal(q,uB0,uB1,uB2),smoothstep(r+.03,r-.08,d));
 float cs=caus(q*vec2(a,1.),uT*.33);c+=cs*(uDay>.5?vec3(.09,.085,.07):vec3(.10,.06,.07));
 c+=w*(uDay>.5?.07:.05);return c;}
vec3 drop(vec3 col,vec2 uv,vec4 D){if(D.z<=0.)return col;float a=uRes.x/uRes.y;vec2 p=vec2(uv.x*a,uv.y),c=vec2(D.x*a,D.y);vec2 q=p-c;
 q.y/=D.w;q.x*=1.+max(0.,-q.y/D.z)*.35*(D.w-1.);float l=length(q)/D.z;
 vec2 sp=p-c-vec2(.012,.03);float sh=exp(-dot(sp,sp)/(D.z*D.z*1.6));col*=1.-sh*.12;
 vec2 fp=p-c-vec2(.01,.022);col+=exp(-dot(fp,fp)/(D.z*D.z*.12))*.13;
 if(l>1.)return col;
 vec3 n=vec3(q/D.z,sqrt(max(0.,1.-l*l)));vec2 suv=(c-q*.75)/vec2(a,1.);
 vec3 inside=scene(suv);inside=mix(inside,inside*inside*1.15,.35)+.02;
 float fr=pow(1.-n.z,2.5);inside=mix(inside,uDay>.5?vec3(1.):vec3(1.,.9,.95),fr*.35);
 inside*=1.-smoothstep(.7,.97,l)*.38;inside+=smoothstep(.9,.985,l)*smoothstep(1.,.985,l)*.35;
 vec3 L=normalize(vec3(-.45,-.55,.75));inside+=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),55.)*1.1;
 inside+=pow(max(0.,dot(reflect(-normalize(vec3(.5,-.3,.8)),n),vec3(0.,0.,1.))),200.)*.6;
 inside+=pow(max(0.,dot(n,normalize(vec3(.35,.6,.7)))),18.)*.22;
 return mix(col,inside,smoothstep(1.,.96,l));}
void main(){vec2 uv=gl_FragCoord.xy/uRes;uv.y=1.-uv.y;vec3 c=scene(uv);c=drop(c,uv,uSpl);c=drop(c,uv,uDrop);
 vec2 v=uv-.5;c*=1.-dot(v,v)*(uDay>.5?.18:.5);gl_FragColor=vec4(c,1.);}`

const hx = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255)
// палитры: после каждой капли фон плавно переходит в следующую
const PD = [['#f7e3e6', '#f2cdd6', '#f6e6dd'], ['#fae6da', '#f4d2c4', '#f7e9e2'], ['#efe3f3', '#e3d3ee', '#f6e6ec'], ['#f6ecdc', '#efdcc4', '#f6e4e2']].map(a => a.map(hx))
const PN = [['#3a1424', '#5a1d38', '#24101a'], ['#3a1a1a', '#5c2a28', '#22100f'], ['#2a1736', '#45204e', '#170c1d'], ['#3a2a16', '#57401e', '#20150c']].map(a => a.map(hx))
const CYC = 30, FORM = 1.1, FALL = 1.15, Y0 = 0.08, RAD = 0.07, Y_HIT = 0.74 // капля раз в 30 секунд

export default function DropBackground({ day }) {
  const ref = useRef(null)
  const dayRef = useRef(day)
  const api = useRef(null)
  useEffect(() => { dayRef.current = day; api.current?.setPal() }, [day])

  useEffect(() => {
    const cv = ref.current
    const gl = cv.getContext('webgl', { antialias: true })
    if (!gl) { document.body.classList.add('no-gl'); return }
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o }
    const pr = gl.createProgram()
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { document.body.classList.add('no-gl'); return }
    document.body.classList.remove('no-gl')
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = {}
    ;['uRes', 'uT', 'uImpT', 'uDay', 'uImp', 'uA0', 'uA1', 'uA2', 'uB0', 'uB1', 'uB2', 'uDrop', 'uSpl'].forEach(n => { U[n] = gl.getUniformLocation(pr, n) })
    let pi = 0, B
    const setA = c => ['uA0', 'uA1', 'uA2'].forEach((n, i) => gl.uniform3fv(U[n], c[i]))
    const setB = c => ['uB0', 'uB1', 'uB2'].forEach((n, i) => gl.uniform3fv(U[n], c[i]))
    const setPal = () => { B = (dayRef.current ? PD : PN)[pi % 4]; setA(B); setB(B) }
    api.current = { setPal }
    // весь экран, но не чётче 1× — легко даже для телевизора и телефона
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uRes, cv.width, cv.height) }
    size(); addEventListener('resize', size); setPal()
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let t0 = performance.now(), impT = -100, dropX = 0.5, last = -1, imp = [0.5, Y_HIT], raf = 0
    const frame = now => {
      const t = (now - t0) / 1000, tc = t + CYC - 1, cyc = Math.floor(tc / CYC), p = tc - cyc * CYC
      if (cyc !== last) { last = cyc; dropX = 0.38 + Math.random() * 0.24 }
      let D = [0, 0, 0, 1], Sp = [0, 0, 0, 1]
      if (p < FORM) { const k = p / FORM; D = [dropX, Y0 * k - 0.02, RAD * (0.25 + 0.75 * Math.sqrt(k)), 1 + 0.15 * k] } // капля набирается
      else if (p < FORM + FALL) { const k = (p - FORM) / FALL; D = [dropX, Y0 + (Y_HIT - Y0) * k * k, RAD, 1.15 + 0.2 * k] } // падает
      else {
        if (impT < t - 1 && p < FORM + FALL + 0.25) { impT = t; imp = [dropX, Y_HIT]; setA(B); pi++; B = (dayRef.current ? PD : PN)[pi % 4]; setB(B) } // удар: новый цвет
        const k = (p - FORM - FALL) / 0.7; if (k < 1) Sp = [imp[0], Y_HIT - 0.13 * Math.sin(k * Math.PI), 0.015, 1 + 0.4 * Math.sin(k * Math.PI)] // маленький отскок
      }
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uImpT, impT); gl.uniform2f(U.uImp, imp[0], imp[1]); gl.uniform1f(U.uDay, dayRef.current ? 1 : 0)
      gl.uniform4fv(U.uDrop, D); gl.uniform4fv(U.uSpl, Sp); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      if (!still) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [])

  return <>
    <canvas id="dropbg" ref={ref} aria-hidden="true" />
    {/* запасной фон, если нет WebGL */}
    <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
    <div className="grain" aria-hidden="true" />
  </>
}
