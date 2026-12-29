import { THREE } from './core.js';
// Soft studio light baked into an environment map so gloss and gold have something to reflect.
export function makeEnv(renderer) {
  const s = new THREE.Scene(), box = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float t=normalize(p).y*.5+.5;gl_FragColor=vec4(mix(vec3(1.,.78,.72),mix(vec3(1.,.93,.95),vec3(.72,.88,1.),smoothstep(.5,1.,t)),smoothstep(.2,.55,t)),1.);}' }));
  s.add(sky); box('#fff5e8', 7, -7, 10, 7, 7, 7); box('#e8f2ff', 3, 9, 6, 4, 4, 8); box('#ffe3f0', 2, 0, 4, -10, 10, 4);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
