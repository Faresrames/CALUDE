// Pós-processamento: sombra de contato (oclusão pela profundidade), ar quente ao longe, brilho suave,
// ACES/sRGB e cor de filme com vinheta. Cada efeito liga e desliga nas configurações.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';

// renderiza a cena (com suavização de bordas) e aplica oclusão e tremor de calor
class CenaPass extends Pass {
  constructor() {
    super();
    this.alvo = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1) });
    this.u = { tCor: { value: this.alvo.texture }, tProf: { value: this.alvo.depthTexture }, px: { value: new THREE.Vector2() }, perto: { value: 0.1 }, longe: { value: 1800 }, ao: { value: 0 }, calor: { value: 0 }, t: { value: 0 }, proj: { value: new THREE.Vector2(1, 1) } };
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VS, fragmentShader: /* glsl */`
      varying vec2 vUv; uniform sampler2D tCor, tProf; uniform vec2 px, proj; uniform float perto, longe, ao, calor, t;
      float prof(vec2 u){ float d=texture2D(tProf,u).x; return perto*longe/(longe-d*(longe-perto)); }
      void main(){
        vec2 u=vUv; float z=prof(u);
        if(calor>0.0){ float k=calor*smoothstep(60.,220.,z)*(1.-smoothstep(900.,1500.,z));
          u+=vec2(sin(u.y*420.+t*7.)*0.6+sin(u.y*910.-t*11.)*0.4, sin(u.x*130.+t*5.)*0.3)*px*1.6*k; }
        vec3 c=texture2D(tCor,u).rgb;
        if(ao>0.0 && z<60.){
          float giro=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.283, oc=0.;
          vec2 raio=proj*0.26/z*0.5;
          for(int i=0;i<12;i++){ float a=giro+float(i)*2.399, r=(float(i)+0.5)/12.;
            vec2 o=vec2(cos(a),sin(a))*raio*r;
            float d1=z-prof(u+o), d2=z-prof(u-o);
            // côncavo: os dois lados opostos estão mais perto que o ponto
            float conc=(d1+d2)*0.5;
            oc+=smoothstep(0.012,0.06,conc)*(1.-smoothstep(0.14,0.34,conc));
          }
          c*=mix(vec3(1.),vec3(0.42,0.4,0.52),clamp(oc/12.*1.9,0.,1.)*ao*(1.-smoothstep(35.,60.,z)));
        }
        gl_FragColor=vec4(c,1.);
      }` }));
  }
  setSize(l, a) { this.alvo.setSize(l, a); this.u.px.value.set(1 / l, 1 / a); }
  render(renderer, saida) {
    renderer.setRenderTarget(this.alvo); renderer.clear(); renderer.render(this.cena, this.camera);
    const c = this.camera; this.u.perto.value = c.near; this.u.longe.value = c.far;
    this.u.proj.value.set(c.projectionMatrix.elements[0], c.projectionMatrix.elements[5]);
    renderer.setRenderTarget(this.renderToScreen ? null : saida); this.quad.render(renderer);
  }
}

const FILME = {
  uniforms: { tDiffuse: { value: null }, forca: { value: 1 } },
  vertexShader: VS,
  fragmentShader: /* glsl */`varying vec2 vUv; uniform sampler2D tDiffuse; uniform float forca;
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb;
      float l=dot(c,vec3(.2126,.7152,.0722));
      vec3 q=c*mix(vec3(0.93,0.95,1.08),vec3(1.06,1.0,0.92),smoothstep(0.1,0.75,l)); // sombra azulada, luz quente
      q=mix(q,q*q*(3.-2.*q),0.18);
      vec2 d=vUv-.5; q*=1.-dot(d,d)*0.42;
      gl_FragColor=vec4(mix(c,q,forca),1.); }`,
};

export function criarPos(renderer) {
  const compositor = new EffectComposer(renderer);
  const cena = new CenaPass(), brilho = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.34, 0.45, 0.92), saida = new OutputPass(), filme = new ShaderPass(FILME);
  for (const p of [cena, brilho, saida, filme]) compositor.addPass(p);
  return {
    ajustar(cfg, l, a) {
      compositor.setPixelRatio(renderer.getPixelRatio()); compositor.setSize(l, a);
      brilho.enabled = cfg.posBrilho && cfg.qualidade !== 'baixo';
      filme.enabled = cfg.posCor;
      const amostras = cfg.qualidade === 'alto' ? 4 : 2;
      if (cena.alvo.samples !== amostras) { cena.alvo.samples = amostras; cena.alvo.dispose(); }
    },
    desenhar(scene, camera, cfg, { calor = 0, t = 0 } = {}) {
      // qualidade baixa: desenha direto, sem efeitos
      if (cfg.qualidade === 'baixo') { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
      cena.cena = scene; cena.camera = camera;
      cena.u.ao.value = cfg.posOclusao && cfg.qualidade !== 'baixo' ? 1 : 0;
      cena.u.calor.value = cfg.posCalor && cfg.qualidade !== 'baixo' ? calor : 0; cena.u.t.value = t;
      compositor.render();
    },
  };
}
