const host = document.querySelector('[data-model]');
const canvas = document.querySelector('#model-canvas');

import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js').then((THREE) => {
if (host && canvas) {
  let renderer;
  try {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#202127');
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(4.4, 3.1, 5.2);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia('(max-width: 650px)').matches ? 1.2 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor('#202127', 1);

    scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x34313e, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 3.0);
    key.position.set(4, 6, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0x2875ff, 22, 12);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    const root = new THREE.Group();
    scene.add(root);
    const material = (color, metalness = .18, roughness = .38) =>
      new THREE.MeshStandardMaterial({ color, metalness, roughness });
    const blue = material('#2868ee', .32);
    const pink = material('#ed1554', .2);
    const yellow = material('#ffe600', .28);
    const silver = material('#aeb8c7', .82, .25);
    const dark = material('#343b49', .55, .35);
    const white = material('#f2f4f8', .12, .3);

    const add = (geometry, mat, x = 0, y = 0, z = 0, parent = root) => {
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const rod = (a, b, radius, mat) => {
      const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
      const direction = new THREE.Vector3().subVectors(end, start);
      const mesh = add(new THREE.CylinderGeometry(radius, radius, direction.length(), 16), mat);
      mesh.position.copy(start).add(end).multiplyScalar(.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
      return mesh;
    };
    const torus = (r, tube, mat, y = 0) => add(new THREE.TorusGeometry(r, tube, 16, 80), mat, 0, y, 0);
    const type = host.dataset.model || 'magnet';

    // A dark presentation plinth gives every model a consistent scale and grounding.
    add(new THREE.CylinderGeometry(2.05, 2.12, .12, 64), dark, 0, -1.02, 0);
    const plinthRing = add(new THREE.TorusGeometry(1.95, .018, 8, 96), yellow, 0, -.94, 0);
    plinthRing.rotation.x = Math.PI / 2;

    if (type === 'balloon') {
      const balloon = add(new THREE.SphereGeometry(.72, 48, 36), pink, 0, .35, 0);
      balloon.scale.set(.86, 1.12, .86);
      add(new THREE.ConeGeometry(.13, .25, 24), pink, 0, -.52, 0);
      rod([0, -.62, 0], [0, -.95, 0], .012, silver);
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI * 2 / 9;
        const bit = add(new THREE.BoxGeometry(.2, .035, .14), yellow, Math.cos(a) * 1.12, -.48 + (i % 3) * .12, Math.sin(a) * .86);
        bit.rotation.y = a;
      }
    } else if (type === 'paper') {
      // A folded paper strip with a visible curl, distinct from the balloon model.
      const sheet = add(new THREE.BoxGeometry(1.45,.035,.92), white, 0,-.2,0);
      sheet.rotation.x = -.12;
      const curl = add(new THREE.TorusGeometry(.34,.035,10,48,Math.PI), yellow, .55,.08,0);
      curl.rotation.z = Math.PI / 2;
    } else if (type === 'tape') {
      // Two adhesive strips and a dispenser, modeled as a separate experiment object.
      add(new THREE.TorusGeometry(.55,.16,18,64), yellow, -.45,-.08,0);
      add(new THREE.CylinderGeometry(.2,.2,.16,32), dark, -.45,-.08,0).rotation.x = Math.PI/2;
      const strip = add(new THREE.BoxGeometry(1.05,.045,.22), white, .62,-.08,0);
      strip.rotation.z = -.16;
    } else if (type === 'water') {
      const points = [new THREE.Vector3(-.85, .72, 0), new THREE.Vector3(-.35, .72, 0), new THREE.Vector3(0, .45, 0), new THREE.Vector3(.2, .05, 0), new THREE.Vector3(.3, -.35, 0)];
      const curve = new THREE.CatmullRomCurve3(points);
      add(new THREE.TubeGeometry(curve, 48, .055, 12, false), blue);
      add(new THREE.SphereGeometry(.14, 24, 16), blue, -.85, .72, 0);
      add(new THREE.SphereGeometry(.12, 24, 16), blue, .3, -.35, 0);
      add(new THREE.SphereGeometry(.58, 40, 28), pink, -1.2, -.25, 0).scale.set(.8, 1.05, .8);
    } else if (type === 'can') {
      const canBody = add(new THREE.CylinderGeometry(.48, .48, 1.28, 48), silver, 0, -.12, 0);
      canBody.rotation.z = Math.PI / 2;
      const canCap = add(new THREE.CylinderGeometry(.46, .46, .035, 48), dark, .64, -.12, 0);
      canCap.rotation.z = Math.PI / 2;
      const canRim = add(new THREE.TorusGeometry(.45, .035, 10, 48), yellow, .66, -.12, 0);
      canRim.rotation.y = Math.PI / 2;
    } else if (type === 'compass') {
      add(new THREE.CylinderGeometry(.92, .92, .18, 64), dark, 0, -.15, 0);
      add(new THREE.CylinderGeometry(.78, .78, .035, 64), white, 0, -.04, 0);
      const needle = new THREE.Group(); root.add(needle);
      const north = add(new THREE.ConeGeometry(.12, .9, 4), pink, 0, .42, 0, needle);
      north.rotation.z = 0;
      const south = add(new THREE.ConeGeometry(.12, .9, 4), blue, 0, -.42, 0, needle);
      south.rotation.z = Math.PI;
      add(new THREE.SphereGeometry(.1, 24, 16), yellow, 0, 0, 0, needle);
      root.userData.compassNeedle = needle;
    } else if (type === 'poles') {
      // Two separate bar magnets make attraction/repulsion easy to inspect.
      const magnetA = new THREE.Group(); root.add(magnetA);
      const magnetB = new THREE.Group(); root.add(magnetB);
      add(new THREE.BoxGeometry(1.05, .34, .42), pink, -.56, .12, 0, magnetA);
      add(new THREE.BoxGeometry(1.05, .34, .42), blue, .56, .12, 0, magnetA);
      add(new THREE.BoxGeometry(1.05, .34, .42), blue, -.56, .12, 0, magnetB);
      add(new THREE.BoxGeometry(1.05, .34, .42), pink, .56, .12, 0, magnetB);
      magnetA.scale.setScalar(.85); magnetB.scale.setScalar(.85);
      magnetA.position.x = -1.05; magnetB.position.x = 1.05;
      magnetA.rotation.z = -.08; magnetB.rotation.z = .08;
      root.userData.magnets = [magnetA, magnetB];
    } else if (type === 'field') {
      // Three-dimensional dipole field arcs around one bar magnet.
      add(new THREE.BoxGeometry(1.8, .38, .48), dark, 0, -.12, 0);
      add(new THREE.BoxGeometry(.88, .4, .5), pink, -.46, -.1, 0);
      add(new THREE.BoxGeometry(.88, .4, .5), blue, .46, -.1, 0);
      for (let i = 0; i < 7; i++) {
        const radius = .72 + i * .16;
        const arc = add(new THREE.TorusGeometry(radius, .012, 8, 100), i % 2 ? blue : yellow, 0, .06, 0);
        arc.rotation.x = Math.PI / 2;
        arc.scale.set(1.15, .55, 1);
      }
    } else if (type === 'magnet') {
      // A miniature maze board with a visible magnetic puck.
      add(new THREE.BoxGeometry(2.5, .12, 1.8), white, 0, -.42, 0);
      const wallMat = material('#65748b', .18, .65);
      const wall = (x,z,w,d) => add(new THREE.BoxGeometry(w,.18,d), wallMat,x,-.28,z);
      wall(-.82,-.48,.12,.95); wall(-.22,.25,1.1,.12); wall(.48,-.38,.12,.95);
      wall(.82,.48,.8,.12); wall(-.9,.55,.72,.12); wall(.12,.72,.12,.48);
      add(new THREE.CylinderGeometry(.18,.18,.12,32), pink, -1.02, -.12, -.62);
      add(new THREE.CylinderGeometry(.22,.22,.16,32), blue, .9, -.12, .62);
    } else if (type === 'electroscope') {
      // Glass jar, metal stem, cap and two separated gold leaves.
      const glass = new THREE.MeshPhysicalMaterial({color:'#b8e7f2',transparent:true,opacity:.22,roughness:.08,metalness:0});
      add(new THREE.CylinderGeometry(.62,.62,1.05,48,1,true), glass, 0, -.25, 0);
      add(new THREE.TorusGeometry(.61,.035,12,48), silver, 0, .28, 0);
      add(new THREE.SphereGeometry(.24,32,24), yellow, 0, .98, 0);
      rod([0,.78,0],[0,-.55,0],.035,silver);
      const leafA = add(new THREE.BoxGeometry(.045,.72,.018), yellow, -.12,-.42,0);
      const leafB = add(new THREE.BoxGeometry(.045,.72,.018), yellow, .12,-.42,0);
      leafA.rotation.z = -.22; leafB.rotation.z = .22;
      root.userData.leaves = [leafA,leafB];
    } else if (type === 'materials') {
      // Distinct sample rack: steel, aluminium, copper, wood and polymer.
      const samples = [
        {x:-1.12,color:'#aab5c5',metal:.85,label:'steel'},
        {x:-.56,color:'#d9e0e8',metal:.7,label:'aluminium'},
        {x:0,color:'#c87942',metal:.75,label:'copper'},
        {x:.56,color:'#a8784f',metal:0,label:'wood'},
        {x:1.12,color:'#4b91d1',metal:0,label:'plastic'}
      ];
      for (const s of samples) {
        const m = material(s.color,s.metal,.3);
        add(new THREE.BoxGeometry(.28,.62,.3),m,s.x,-.12,0);
        add(new THREE.BoxGeometry(.34,.06,.36),dark,s.x,-.46,0);
      }
      add(new THREE.BoxGeometry(1.1,.2,.3),pink,0,.68,0);
      add(new THREE.BoxGeometry(.52,.22,.32),blue,-.29,.68,0);
    } else if (type === 'coil') {
      add(new THREE.CylinderGeometry(.22, .22, 1.8, 32), silver, 0, 0, 0).rotation.z = Math.PI / 2;
      for (let i = 0; i < 11; i++) {
        const ring = add(new THREE.TorusGeometry(.38, .045, 12, 48), pink, -.78 + i * .156, 0, 0);
        ring.rotation.y = Math.PI / 2;
      }
      add(new THREE.BoxGeometry(.42, .62, .68), blue, -1.22, 0, 0);
      add(new THREE.BoxGeometry(.42, .62, .68), pink, 1.22, 0, 0);
    } else if (type === 'generator') {
      add(new THREE.CylinderGeometry(.16, .16, 1.8, 32), silver, 0, 0, 0).rotation.z = Math.PI / 2;
      const coil = new THREE.Group(); root.add(coil);
      for (let i = 0; i < 7; i++) {
        const loop = add(new THREE.TorusGeometry(.62, .035, 10, 64), yellow, 0, 0, 0, coil);
        loop.rotation.y = Math.PI / 2;
        loop.position.x = -.42 + i * .14;
      }
      add(new THREE.BoxGeometry(.5, .82, .48), pink, -1.22, 0, 0);
      add(new THREE.BoxGeometry(.5, .82, .48), blue, 1.22, 0, 0);
      root.userData.spinPart = coil;
    } else if (type === 'motor') {
      torus(.92, .12, silver, 0).rotation.x = Math.PI / 2;
      add(new THREE.BoxGeometry(.32, 1.35, .32), pink, -.68, 0, 0);
      add(new THREE.BoxGeometry(.32, 1.35, .32), blue, .68, 0, 0);
      const rotor = new THREE.Group(); root.add(rotor);
      add(new THREE.BoxGeometry(.2, 1.1, .25), yellow, 0, 0, 0, rotor);
      add(new THREE.CylinderGeometry(.12, .12, 1.65, 24), silver, 0, 0, 0, rotor).rotation.z = Math.PI / 2;
      root.userData.spinPart = rotor;
    } else if (type === 'lemon') {
      const fruit = add(new THREE.SphereGeometry(.7, 48, 32), yellow, 0, .05, 0);
      fruit.scale.set(1.18, .72, .72);
      add(new THREE.ConeGeometry(.13, .25, 20), yellow, -.78, .05, 0).rotation.z = Math.PI / 2;
      add(new THREE.ConeGeometry(.13, .25, 20), yellow, .78, .05, 0).rotation.z = -Math.PI / 2;
      rod([-.35, .72, 0], [-.35, -.48, 0], .055, silver);
      rod([.35, .72, 0], [.35, -.48, 0], .055, pink);
    } else if (type === 'series') {
      // Two lamp holders in a single series loop with a clear wire path.
      const wire = (pts, color) => {
        const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
        add(new THREE.TubeGeometry(curve, 40, .035, 10, false), color);
      };
      add(new THREE.BoxGeometry(.42,.72,.42),blue,-.92,-.05,0);
      add(new THREE.SphereGeometry(.22,28,20),yellow,-.15,.42,0);
      add(new THREE.SphereGeometry(.22,28,20),yellow,.62,.42,0);
      wire([[-.7,.3,0],[-.35,.72,0],[.4,.72,0],[.62,.55,0]],pink);
      wire([[.62,.2,0],[.5,-.5,0],[-.8,-.5,0],[-.92,-.42,0]],silver);
    } else if (type === 'circuit') {
      add(new THREE.BoxGeometry(.48, .82, .45), blue, -1.05, -.12, 0);
      add(new THREE.BoxGeometry(.12, .5, .12), silver, -.77, -.12, 0);
      add(new THREE.SphereGeometry(.3, 32, 24), yellow, .95, .2, 0);
      const wire = (pts, color) => {
        const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
        add(new THREE.TubeGeometry(curve, 36, .035, 10, false), color);
      };
      wire([[-.77,.12,0],[-.35,.72,0],[.45,.72,0],[.95,.5,0]], pink);
      wire([[.95,-.1,0],[.5,-.62,0],[-.5,-.62,0],[-1.05,-.52,0]], yellow);
      rod([-.1, .72, 0], [.18, .95, 0], .045, silver);
    } else {
      add(new THREE.SphereGeometry(.72, 40, 28), blue);
      add(new THREE.TorusGeometry(1.05, .045, 12, 72), yellow, 0, .1, 0).rotation.x = Math.PI / 2;
    }

    let yaw = .72, pitch = .42, distance = 5.7, dragging = false, pointerX = 0, pointerY = 0;
    const target = new THREE.Vector3(0, -.05, 0);
    const placeCamera = () => {
      camera.position.set(
        target.x + distance * Math.sin(yaw) * Math.cos(pitch),
        target.y + distance * Math.sin(pitch),
        target.z + distance * Math.cos(yaw) * Math.cos(pitch)
      );
      camera.lookAt(target);
    };
    canvas.addEventListener('pointerdown', event => {
      dragging = true; pointerX = event.clientX; pointerY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('is-dragging');
    });
    canvas.addEventListener('pointermove', event => {
      if (!dragging) return;
      yaw -= (event.clientX - pointerX) * .008;
      pitch = THREE.MathUtils.clamp(pitch + (event.clientY - pointerY) * .006, .08, 1.15);
      pointerX = event.clientX; pointerY = event.clientY; placeCamera();
      if (reducedMotion) renderer.render(scene, camera);
    });
    const stopDrag = () => { dragging = false; canvas.classList.remove('is-dragging'); };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);
    canvas.addEventListener('wheel', event => {
      event.preventDefault();
      distance = THREE.MathUtils.clamp(distance + event.deltaY * .004, 3.3, 8);
      placeCamera();
      if (reducedMotion) renderer.render(scene, camera);
    }, { passive: false });
    canvas.addEventListener('contextmenu', event => event.preventDefault());
    placeCamera();

    const resize = () => {
      const width = Math.max(220, host.clientWidth || 320);
      const height = Math.max(210, host.clientHeight || 250);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(host);
    else window.addEventListener('resize', resize, { passive: true });
    resize();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let pageVisible = !document.hidden;
    const draw = () => renderer.render(scene, camera);
    const animate = (time = 0) => {
      if (!pageVisible || reducedMotion) return;
      frame = requestAnimationFrame(animate);
      if (!dragging) { yaw += .00075; placeCamera(); }
      if (root.userData.spinPart) root.userData.spinPart.rotation.y += .006;
      if (root.userData.compassNeedle) root.userData.compassNeedle.rotation.y = Math.sin(time * .00022) * .12;
      if (root.userData.leaves) {
        const spread = .22 + Math.sin(time * .00075) * .035;
        root.userData.leaves[0].rotation.z = -spread;
        root.userData.leaves[1].rotation.z = spread;
      }
      if (root.userData.magnets) {
        const shift = Math.sin(time * .00042) * .12;
        root.userData.magnets[0].position.x = -1.05 - shift;
        root.userData.magnets[1].position.x = 1.05 + shift;
      }
      draw();
    };
    const handleVisibility = () => {
      pageVisible = !document.hidden;
      if (!pageVisible) cancelAnimationFrame(frame);
      else if (!reducedMotion) animate();
      else draw();
    };
    const handlePageShow = () => {
      pageVisible = !document.hidden;
      cancelAnimationFrame(frame);
      if (pageVisible && !reducedMotion) animate();
      else draw();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pageshow', handlePageShow);
    if (reducedMotion) draw(); else animate();
    window.addEventListener('pagehide', (event) => {
      cancelAnimationFrame(frame);
      // Keep the renderer alive when the browser stores this page in its
      // back-forward cache; it will resume on pageshow.
      if (event.persisted) return;
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pageshow', handlePageShow);
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', resize);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((item) => item.dispose());
        }
      });
      renderer.dispose();
    }, { once: true });
  } catch (error) {
    console.error('3D model failed:', error);
    if (renderer) renderer.dispose();
    host.innerHTML = '<div class="model-fallback" role="status">مدل سه‌بعدی در این مرورگر بارگذاری نشد. صفحه را دوباره بارگذاری کن یا از شبیه‌سازی پایین صفحه استفاده کن.</div>';
  }
}
}).catch((error) => {
  console.error('Three.js could not be loaded:', error);
  if (host) host.innerHTML = '<div class="model-fallback" role="status">مدل سه‌بعدی بارگذاری نشد؛ اتصال اینترنت را بررسی کن و صفحه را دوباره بارگذاری کن.</div>';
});
