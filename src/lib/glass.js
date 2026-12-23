/* Liquid glass over type. A few spheres are melted together (smooth-min distance field),
   ray-marched, and used as a lens on a texture that holds the headline. */

export const BALLS = 6
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec4 uB[${BALLS}];
uniform float uT,uDark;

float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float map(vec3 p){
  float d=9.;
  for(int i=0;i<${BALLS};i++)d=smin(d,length(p-uB[i].xyz)-uB[i].w,.34);
  return d+.007*sin(p.x*7.+uT*1.3)*sin(p.y*6.-uT)*sin(p.z*6.+uT*.7);
}
vec3 normal(vec3 p){
  vec2 e=vec2(.004,-.004);
  return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
}
vec3 page(vec2 q){return texture2D(uTex,vec2(q.x*uRes.y/uRes.x*.5+.5,.5-.5*q.y)).rgb;}
vec2 bend(vec3 p,vec3 n,float ior){vec3 r=refract(vec3(0.,0.,-1.),n,1./ior);return p.xy+r.xy/max(-r.z,.2)*(p.z+1.05);}
float box(vec2 q,vec2 c,vec2 s,float b){vec2 d=abs(q-c)-s;return 1.-smoothstep(-b,b,max(d.x,d.y));}

void main(){
  vec2 q=(gl_FragCoord.xy-.5*uRes)/uRes.y*2.;
  vec3 col=page(q);
  float flat2=9.;
  for(int i=0;i<${BALLS};i++)flat2=min(flat2,length(q-uB[i].xy)-uB[i].w);
  float sh=9.;
  for(int i=0;i<${BALLS};i++)sh=smin(sh,length(q-uB[i].xy-vec2(.05,-.13))-uB[i].w*.92,.3);
  float s=exp(-max(sh,0.)*7.);
  vec3 warm=.5+.5*cos(6.283*(vec3(.02,.35,.62)+q.x*.35+q.y*.2+uT*.03));
  col=mix(col*(1.-.2*s*(1.-uDark)),col+warm*.12*s,uDark);
  if(flat2<.3){
    float z=1.3,m=9.;vec3 p=vec3(q,z),best=p;
    for(int i=0;i<44;i++){
      p.z=z;float d=map(p);
      if(d<m){m=d;best=p;}
      if(d<.0012||z<-1.)break;
      z-=d*.92;
    }
    float px=2.4/uRes.y,a=1.-smoothstep(0.,px,m-.0012);
    if(a>0.){
      vec3 n=normal(best);
      float f=1.-clamp(n.z,0.,1.);
      vec3 g=vec3(page(bend(best,n,1.17)).r,page(bend(best,n,1.21)).g,page(bend(best,n,1.26)).b);
      vec3 film=.5+.5*cos(6.283*(vec3(.0,.33,.62)+n.x*.3+n.y*.42+f*.85+uT*.04));
      g=mix(g,film,.06+.62*smoothstep(.25,1.,f));
      g*=1.-.3*smoothstep(.72,.98,f);
      vec3 r=reflect(vec3(0.,0.,-1.),n);
      g+=box(r.xy,vec2(-.42,.62),vec2(.2,.13),.03)*.85;
      g+=box(r.xy,vec2(.66,-.42),vec2(.05,.3),.05)*.35;
      g+=pow(f,5.)*.35;
      col=mix(col,g,a);
    }
  }
  gl_FragColor=vec4(col,1.);
}`

export function createGlass(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const prog = gl.createProgram()
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, code)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(sh))
      return null
    }
    gl.attachShader(prog, sh)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]])
    gl.texParameteri(gl.TEXTURE_2D, k, v)
  const u = Object.fromEntries(['uRes', 'uB', 'uT', 'uDark'].map((k) => [k, gl.getUniformLocation(prog, k)]))
  return {
    setPage(source) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    },
    render(balls, t, dark) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u.uRes, canvas.width, canvas.height)
      gl.uniform4fv(u.uB, balls)
      gl.uniform1f(u.uT, t)
      gl.uniform1f(u.uDark, dark ? 1 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
