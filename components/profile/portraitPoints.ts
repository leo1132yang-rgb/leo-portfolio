// The source is the transparent studio portrait. A jittered grid keeps the
// glasses legible at small sizes. The second pass draws just the airborne dust.
const vertex = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D portrait;
uniform int side;
uniform float density;
uniform float time;
uniform float phase;
uniform bool dust;
uniform vec3 pointer;
out vec4 tint;
out float glow;

uint hash(uint x) {
  x ^= x >> 16u;
  x *= 0x7feb352du;
  x ^= x >> 15u;
  x *= 0x846ca68bu;
  return x ^ (x >> 16u);
}
float seed(uint i) {
  return float(hash(uint(gl_VertexID)*8u + i)) / 4294967296.;
}

void main() {
  vec4 r=vec4(seed(0u),seed(1u),seed(2u),seed(3u));
  vec2 texel = vec2(gl_VertexID % side, gl_VertexID / side);
  vec2 uv = (texel + .5 + (r.xy-.5)*.66)/float(side);
  vec4 ink = textureLod(portrait, uv, max(0.,log2(float(textureSize(portrait,0).x)/float(side))-.55));
  gl_Position = vec4(2.,2.,0.,1.);
  gl_PointSize = 1.;
  if (ink.a < .08) return;

  vec2 p = uv - vec2(.5,.405);
  float value = dot(ink.rgb,vec3(.299,.587,.114));
  float radius = length(p * vec2(4.22,2.67));
  // Preserve the central features. Loosen the hair, temples and jacket along
  // uneven contours instead of revealing the rectangular bounds of a photo.
  float edge = smoothstep(.68,1.20,radius + .048*sin(34.*p.y+9.*p.x));
  float hem = smoothstep(.69,.977,uv.y+.06*p.x+.016*sin(19.*p.x));
  float coat = smoothstep(.085,.43,abs(p.x))*.70;
  float loose = max(mix(edge*.8,coat,smoothstep(.54,.75,uv.y)),hem);
  float slip = smoothstep(1.-loose,1.3-loose, r.z)*loose*(1.-.45*hem);
  float strand = seed(4u);
  float wind = time*.34 + 6.28*strand;
  float dir = p.x<0.?-1.:1.;
  float wave = sin(uv.y*12.+dir*1.4+time*.36);
  float shine = .5+.5*sin(wind*2.3+uv.x*21.);
  float shade = smoothstep(.04,.62,value);
  float lift = max(.0,1.-radius*radius);
  float depth = lift*.09 + .045*shade + (.5-r.w)*.09;

  // Irregular trails of particles detach from the silhouette, even at rest.
  float release = slip;
  vec2 drift = vec2(dir*(.035+.24*r.y)+.045*wave,
                    -.1+.12*wave+.055*sin(wind+uv.x*6.));
  vec2 target = uv + drift * release;
  float floatiness = release * (.16+strand*.84);
  target += floatiness * vec2(.045*cos(wind),.062*sin(wind*1.3));

  // Streams of motes gently crest over the shoulders and trail off in the
  // surrounding cloud. They follow a longer, slower path than the face.
  if(dust){
    float u = fract(seed(6u) + .024*time);
    float t = u + .012*sin(time+strand*6.);
    float bend = sin(t*4.3 - time*.28 + dir);
    float flow = floor(strand*4.)-1.5;
    float jitter = (r.x+r.y-1.)*(.007+.14*pow(r.w,3.));
    target = vec2(.5+dir*(.13+t*.67 + jitter), .74 - t*(.2+.26*dir) + .105*bend);
    target.y += jitter + flow*.045*sin(t*5.+dir+.26*time);
    target.y += .065*(p.y-.12)*sin(t*5.+.2*time);
    release = u;
  }
  float delay = .066*r.w + .155*loose + .118*(p.y+.62*p.x);
  float collection = smoothstep(.0,.66,phase-delay);
  float flight = (1.-collection)*(1.-collection);
  // Start on curling ribbons at different distances, then pull in towards
  // the high-contrast central area first. Dust closer to the lens moves faster.
  float line = floor(4.*strand)-1.5;
  float spread = .008 + .28*pow(seed(5u),3.);
  vec2 jet = vec2((r.x-.5)*1.65, spread*(r.y+r.z-1.));
  float theta = -(.21+.17*line)*sin(3.1416*flight);
  jet.y += .18*sin(5.6*jet.x+line*.38+time*.91) - .39*jet.x + line*.028;
  vec2 path = mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*jet;
  vec2 pos = mix(target,vec2(.5,.405)+path,flight);
  depth += (.5-strand)*.28*flight;
  pos = vec2(.5,.405) + (pos-vec2(.5,.405)) / (1.-.58*depth*flight);

  // The moving light stirs the outer dust without pulling the eyes or mouth.
  vec2 diff = pos-pointer.xy;
  float nearPointer = (1.-smoothstep(.01,.34,length(diff)))*pointer.z;
  float push = nearPointer * max(release,loose*.22);
  pos += (diff + vec2(-diff.y,diff.x)*.65) * push*.9;
  float fade = (1.-smoothstep(.6,.79,abs(pos.x-.5))) *
               (1.-smoothstep(.45,.59,abs(pos.y-.425)));
  float grain = (.5-r.w)*.084;
  vec3 amber = mix(vec3(.99,.55,.25), vec3(1.,.92,.74),r.y);
  vec3 pigment = mix(ink.rgb,vec3(1.04,.92,.77)*value,.44);
  vec3 color = pigment*(1.10+grain)+vec3(.07,.037,.015)*loose;
  float size = 2.40 + .26*(r.y-.5) + .09*shade;
  float alpha = ink.a * (1.-.94*hem)*(1.-.56*loose);
  glow = 0.;

  if(dust) {
    float tail = smoothstep(.02,.26,release)*(1.-smoothstep(.33,.94,release));
    color = amber*1.25;
    alpha = tail * (.22+.78*shine)*(.12+.67*pow(r.w,3.));
    size = .44+1.45*r.z;
    glow = smoothstep(.948,1.,seed(7u));
  } else {
    float chip = clamp(slip*2.,0.,1.);
    color = mix(color,amber*(.52+.48*shine),sqrt(chip));
    size *= 1.-.41*loose+.25*hem;
    alpha *= 1.-.79*chip;
    color += amber * nearPointer * (.042+.15*loose);
  }
  float inAir = 1.-smoothstep(.6,.97,collection);
  color = mix(color,amber, inAir);
  // A small number of grains stay incandescent as the image comes into focus.
  float fire = smoothstep(.963,1.,seed(7u));
  float crest = sin(inAir*3.14159);
  color += amber*fire*crest;
  alpha += fire*crest*.5;
  alpha = mix(alpha,.05+.56*pow(r.z,9.),inAir);
  glow = mix(glow,fire,inAir);
  alpha *= fade * (1.+.55*push);
  size = mix(size,1.12+.32*r.y,inAir) * (1.+.55*push);
  size *= 1.+.65*depth*flight;
  size *= 1.+4.0*glow;
  tint = vec4(color,clamp(alpha,0.,1.));
  gl_PointSize = max(1.,density*size);
  // The canvas extends 30% horizontally and 20% vertically beyond the portrait.
  gl_Position = vec4((pos - .5) * vec2(2./1.6, -2./1.4), 0., 1.);
}
`;

const fragment = `#version 300 es
precision highp float;
in vec4 tint;
in float glow;
out vec4 color;
void main() {
  vec2 delta=2.*gl_PointCoord-1.;
  float d=dot(delta,delta);
  float a=tint.a*mix(1.-smoothstep(.29,1.,d), exp(-d*6.),glow);
  color=vec4(tint.rgb*a,a);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export function createPortrait(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return;
  // The point positions are generated from gl_VertexID, without uploading a
  // new vertex buffer for each frame. Both passes share a single texture.
  const program = gl.createProgram();
  const vs = compile(gl, gl.VERTEX_SHADER, vertex);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  const texture = gl.createTexture();
  const dispose = () => {
    gl.deleteProgram(program);
    gl.deleteTexture(texture);
  };
  if (!program || !texture || !vs || !fs) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    dispose();
    return;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return;
  }
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const location = (name: string) => gl.getUniformLocation(program, name);
  const phase = location("phase"),
    time = location("time"),
    pointer = location("pointer"),
    side = location("side"),
    density = location("density"),
    dust = location("dust");
  let count = 0,
    scale = 1;
  return {
    dispose,
    resize(width: number) {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      scale = width * ratio;
      count = Math.min(394, Math.max(152, Math.round(width * 0.91 + (ratio - 1) * 90)));
      canvas.width = Math.round(scale * 1.6);
      canvas.height = Math.round(scale * 1.4);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(seconds: number, progress: number, x: number, y: number, force: number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time, seconds);
      gl.uniform1f(phase, progress);
      gl.uniform3f(pointer, x, y, force);
      gl.uniform1f(density, scale / count);
      gl.uniform1i(side, count);
      gl.uniform1i(dust, 0);
      gl.drawArrays(gl.POINTS, 0, count * count);
      const sparks = Math.floor(count * 0.45);
      gl.uniform1i(side, sparks);
      gl.uniform1i(dust, 1);
      gl.drawArrays(gl.POINTS, 0, sparks * sparks);
    },
  };
}
