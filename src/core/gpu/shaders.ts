// Scene vertex shader
export const VS_SCENE = `#version 300 es
precision highp float;
in vec3 aPosition;
in vec3 aNormal;
in vec3 aOffset;
in vec3 aScaleRot;
in vec3 aColorSeed;
uniform mat4 uProjection;
uniform mat4 uView;
uniform float u_time;
out vec3 vColor;
out vec3 vNormal;
out vec3 vWorldPos;
out float vDepth;
out vec3 vViewDir;
void main() {
  float ax = u_time * aScaleRot.y + aScaleRot.z;
  float ay = u_time * aScaleRot.y * 0.7 + aColorSeed.x;
  float az = u_time * aScaleRot.y * 0.5 + aColorSeed.y;
  float cx=cos(ax),sx=sin(ax),cy=cos(ay),sy=sin(ay),cz=cos(az),sz=sin(az);
  vec3 p = aPosition;
  vec3 r1 = vec3(p.x, p.y*cx-p.z*sx, p.y*sx+p.z*cx);
  vec3 r2 = vec3(r1.x*cy+r1.z*sy, r1.y, -r1.x*sy+r1.z*cy);
  vec3 rot = vec3(r2.x*cz-r2.y*sz, r2.x*sz+r2.y*cz, r2.z) * aScaleRot.x;
  vec3 n = aNormal;
  vec3 n1 = vec3(n.x, n.y*cx-n.z*sx, n.y*sx+n.z*cx);
  vec3 n2 = vec3(n1.x*cy+n1.z*sy, n1.y, -n1.x*sy+n1.z*cy);
  vec3 norm = vec3(n2.x*cz-n2.y*sz, n2.x*sz+n2.y*cz, n2.z);
  vec3 pos = rot + aOffset;
  pos.y += sin(u_time*2.0+aOffset.x)*0.15;
  pos.x += cos(u_time*1.5+aOffset.y)*0.1;
  vec4 vp = uView * vec4(pos,1.0);
  gl_Position = uProjection * vp;
  vNormal = normalize(norm);
  vWorldPos = pos;
  vDepth = gl_Position.z/gl_Position.w;
  vViewDir = normalize(-vp.xyz);
  vColor = vec3(0.5+0.5*sin(u_time*0.8+aColorSeed.x+aOffset.x*0.3),0.5+0.5*sin(u_time*1.1+aColorSeed.y+aOffset.y*0.3),0.5+0.5*sin(u_time*0.6+aColorSeed.z+aOffset.z*0.3));
}`;

export const FS_SCENE = `#version 300 es
precision highp float;
in vec3 vColor;
in vec3 vNormal;
in vec3 vWorldPos;
in float vDepth;
in vec3 vViewDir;
uniform float u_time;
out vec4 fragColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise2D(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5;mat2 rot=mat2(0.8,0.6,-0.6,0.8);for(int i=0;i<6;i++){v+=a*noise2D(p);p=rot*p*2.0;a*=0.5;}return v;}
vec3 getNMap(vec3 wp){float e=0.05,h0=fbm(wp.xz*8.0+u_time*0.3),hx=fbm((wp.xz+vec2(e,0))*8.0+u_time*0.3),hz=fbm((wp.xz+vec2(0,e))*8.0+u_time*0.3);return normalize(vNormal+normalize(vec3(h0-hx,e,h0-hz))*0.3);}
void main(){
  vec3 n=getNMap(vWorldPos);
  vec3 l1=normalize(vec3(1,1,1)),l2=normalize(vec3(-1,0.5,-0.5)),l3=normalize(vec3(0.3,-0.5,0.8));
  float d1=max(dot(n,l1),0.0),d2=max(dot(n,l2),0.0),d3=max(dot(n,l3),0.0);
  vec3 h1=normalize(l1+vViewDir),h2=normalize(l2+vViewDir);
  float s1=pow(max(dot(n,h1),0.0),64.0),s2=pow(max(dot(n,h2),0.0),48.0);
  float ssao=clamp(1.0-smoothstep(0.0,1.0,vDepth)*0.5+fbm(vWorldPos.xy*3.0)*0.1,0.3,1.0);
  float rim=pow(1.0-max(dot(vViewDir,n),0.0),3.0);
  vec3 ambient=vColor*0.1*ssao,diffuse=vColor*(d1*0.5+d2*0.2+d3*0.15),specular=vec3(1)*(s1*0.35+s2*0.15),rimC=vColor*rim*0.4;
  vec3 col=ambient+diffuse+specular+rimC;
  col=mix(col,vec3(0.05,0.06,0.1),smoothstep(0.0,1.0,vDepth*0.15));
  col=(col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);
  col=pow(clamp(col,0.0,1.0),vec3(1.0/2.2));
  fragColor=vec4(col,1.0);
}`;

export const VS_POST = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
void main(){vUv=aPosition*0.5+0.5;gl_Position=vec4(aPosition,0.0,1.0);}`;

export const FS_POST = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
uniform float u_time;
uniform vec2 uRes;
out vec4 fragColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 blurH(sampler2D t,vec2 uv,vec2 r){vec2 ts=1.0/r;vec3 c=vec3(0);float w[7];w[0]=0.004;w[1]=0.016;w[2]=0.064;w[3]=0.141;w[4]=0.064;w[5]=0.016;w[6]=0.004;for(int i=0;i<7;i++){float o=float(i-3);c+=texture(t,uv+vec2(o*ts.x*3.0,0.0)).rgb*w[i];}return c;}
vec3 blurV(sampler2D t,vec2 uv,vec2 r){vec2 ts=1.0/r;vec3 c=vec3(0);float w[7];w[0]=0.004;w[1]=0.016;w[2]=0.064;w[3]=0.141;w[4]=0.064;w[5]=0.016;w[6]=0.004;for(int i=0;i<7;i++){float o=float(i-3);c+=texture(t,uv+vec2(0.0,o*ts.y*3.0)).rgb*w[i];}return c;}
void main(){
  float ab=0.003*(1.0+length(vUv-0.5));
  float r=texture(uScene,vUv+vec2(ab,0)).r,g=texture(uScene,vUv).g,b=texture(uScene,vUv-vec2(ab,0)).b;
  vec3 sc=vec3(r,g,b);
  vec3 bloom=(blurH(uScene,vUv,uRes)+blurV(uScene,vUv,uRes))*0.5*0.4;
  sc+=bloom*smoothstep(0.5,1.0,dot(bloom,vec3(0.2126,0.7152,0.0722)));
  sc*=1.0-1.2*pow(length(vUv-0.5)*1.4,2.0)+0.4;
  sc+=(hash(vUv*uRes+u_time*100.0)-0.5)*0.04;
  fragColor=vec4(clamp(sc,0.0,1.0),1.0);
}`;

export const CUBE_VERTS = new Float32Array([
  -0.5,-0.5,0.5, 0.5,-0.5,0.5, 0.5,0.5,0.5, -0.5,0.5,0.5,
  -0.5,-0.5,-0.5, -0.5,0.5,-0.5, 0.5,0.5,-0.5, 0.5,-0.5,-0.5,
  -0.5,0.5,-0.5, -0.5,0.5,0.5, 0.5,0.5,0.5, 0.5,0.5,-0.5,
  -0.5,-0.5,-0.5, 0.5,-0.5,-0.5, 0.5,-0.5,0.5, -0.5,-0.5,0.5,
  0.5,-0.5,-0.5, 0.5,0.5,-0.5, 0.5,0.5,0.5, 0.5,-0.5,0.5,
  -0.5,-0.5,-0.5, -0.5,-0.5,0.5, -0.5,0.5,0.5, -0.5,0.5,-0.5,
]);

export const CUBE_NORMALS = new Float32Array([
  0,0,1,0,0,1,0,0,1,0,0,1, 0,0,-1,0,0,-1,0,0,-1,0,0,-1,
  0,1,0,0,1,0,0,1,0,0,1,0, 0,-1,0,0,-1,0,0,-1,0,0,-1,0,
  1,0,0,1,0,0,1,0,0,1,0,0, -1,0,0,-1,0,0,-1,0,0,-1,0,0,
]);

export const CUBE_INDICES = new Uint16Array([
  0,1,2,0,2,3, 4,5,6,4,6,7, 8,9,10,8,10,11,
  12,13,14,12,14,15, 16,17,18,16,18,19, 20,21,22,20,22,23,
]);
