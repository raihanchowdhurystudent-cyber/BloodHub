import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Eye, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';

interface ThreeBioCellViewerProps {
  theme?: string;
}

export const ThreeBioCellViewer: React.FC<ThreeBioCellViewerProps> = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeModel, setActiveModel] = useState<'rbc' | 'hemoglobin' | 'leukocyte' | 'platelet'>('rbc');
  const [isRotating, setIsRotating] = useState(true);
  const [materialMode, setMaterialMode] = useState<'pbr' | 'translucent' | 'wireframe'>('pbr');
  const [flowSpeed, setFlowSpeed] = useState(1.0);
  const [isInspectMode, setIsInspectMode] = useState(false);

  // Store mutable state in ref to avoid recreating Three.js scene on react re-renders
  const stateRef = useRef({
    activeModel,
    isRotating,
    materialMode,
    flowSpeed,
    isInspectMode,
  });

  useEffect(() => {
    stateRef.current = {
      activeModel,
      isRotating,
      materialMode,
      flowSpeed,
      isInspectMode,
    };
  }, [activeModel, isRotating, materialMode, flowSpeed, isInspectMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Detect software WebGL guard
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    // 2. Renderer setup
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // 3. Scene and Camera
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 5.5);

    // 4. Procedural RoomEnvironment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 5. Studio Lighting Rig
    const keyLight = new THREE.DirectionalLight(0xfff1e6, 2.5);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff6b6b, 2.0);
    rimLight.position.set(-4, -2, -4);
    scene.add(rimLight);

    const hemiLight = new THREE.HemisphereLight(0xffebee, 0x1f0b0e, 1.0);
    scene.add(hemiLight);

    // 6. Soft radial contact shadow floor
    const shadowGeo = new THREE.PlaneGeometry(6, 6);
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d')!;
    const grad = sCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(0,0,0,0.5)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.18)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);

    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.5;
    scene.add(shadowMesh);

    // 7. Composite Procedural Models (THREE.Group)
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // Helper material creator
    const getCellMaterial = (color: number, roughness = 0.35, metalness = 0.15) => {
      const mode = stateRef.current.materialMode;
      if (mode === 'wireframe') {
        return new THREE.MeshStandardMaterial({
          color,
          wireframe: true,
          roughness: 0.2,
          metalness: 0.8,
        });
      }
      if (mode === 'translucent') {
        return new THREE.MeshPhysicalMaterial({
          color,
          roughness: 0.15,
          metalness: 0.1,
          transparent: true,
          opacity: 0.75,
          transmission: isSoftwareGl ? 0 : 0.85,
          thickness: 1.2,
          clearcoat: 0.8,
        });
      }
      return new THREE.MeshPhysicalMaterial({
        color,
        roughness,
        metalness,
        clearcoat: 0.6,
        clearcoatRoughness: 0.25,
      });
    };

    // A. Erythrocyte (RBC) - Composite 4-part Procedural Model
    const rbcGroup = new THREE.Group();
    rbcGroup.name = 'rbc';

    // Lathe profile for biconcave disc
    const rbcPoints: THREE.Vector2[] = [];
    const rbcResolution = 28;
    for (let i = 0; i <= rbcResolution; i++) {
      const u = i / rbcResolution; // 0 to 1
      const r = u * 1.5;
      // Biconcave disk cross section mathematical curve
      const thickness = 0.65 * Math.sqrt(Math.max(0, 1 - Math.pow(r / 1.5, 2))) * (0.2 + 0.9 * Math.pow(r / 1.5, 2));
      rbcPoints.push(new THREE.Vector2(r, thickness));
    }
    const rbcGeo = new THREE.LatheGeometry(rbcPoints, 48);
    rbcGeo.computeVertexNormals();
    const rbcMainMat = getCellMaterial(0xd91b24, 0.28, 0.2);
    const rbcMesh = new THREE.Mesh(rbcGeo, rbcMainMat);
    rbcMesh.castShadow = !isSoftwareGl;
    rbcMesh.receiveShadow = !isSoftwareGl;
    rbcGroup.add(rbcMesh);

    // RBC secondary inner torus membrane accent
    const rbcTorusGeo = new THREE.TorusGeometry(1.05, 0.08, 16, 48);
    const rbcTorusMat = getCellMaterial(0x990000, 0.45, 0.1);
    const rbcTorus = new THREE.Mesh(rbcTorusGeo, rbcTorusMat);
    rbcTorus.rotation.x = Math.PI / 2;
    rbcGroup.add(rbcTorus);

    // RBC central lipid depression disc
    const rbcCoreGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.08, 24);
    const rbcCoreMat = getCellMaterial(0x800000, 0.5, 0.05);
    const rbcCore = new THREE.Mesh(rbcCoreGeo, rbcCoreMat);
    rbcGroup.add(rbcCore);

    masterGroup.add(rbcGroup);

    // B. Hemoglobin Tetramer - Composite 8-part Model
    const hbGroup = new THREE.Group();
    hbGroup.name = 'hemoglobin';
    hbGroup.visible = false;

    const subunitMatAlpha = getCellMaterial(0xef4444, 0.25, 0.3);
    const subunitMatBeta = getCellMaterial(0xb91c1c, 0.3, 0.25);
    const hemeCoreMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.9,
      roughness: 0.15,
    });

    const subunitPositions = [
      new THREE.Vector3(0.65, 0.6, 0),
      new THREE.Vector3(-0.65, 0.6, 0.2),
      new THREE.Vector3(0.55, -0.65, 0.2),
      new THREE.Vector3(-0.55, -0.65, -0.1),
    ];

    subunitPositions.forEach((pos, idx) => {
      const globule = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 24, 24),
        idx % 2 === 0 ? subunitMatAlpha : subunitMatBeta
      );
      globule.position.copy(pos);
      globule.castShadow = !isSoftwareGl;
      hbGroup.add(globule);

      // Iron Heme Disc in center of each subunit
      const heme = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 16), hemeCoreMat);
      heme.position.copy(pos).multiplyScalar(1.2);
      heme.lookAt(0, 0, 0);
      hbGroup.add(heme);
    });

    masterGroup.add(hbGroup);

    // C. Leukocyte (White Blood Cell) - Composite Multi-receptor Model
    const wbcGroup = new THREE.Group();
    wbcGroup.name = 'leukocyte';
    wbcGroup.visible = false;

    const wbcCoreGeo = new THREE.SphereGeometry(1.2, 32, 32);
    const wbcCoreMat = getCellMaterial(0xf1f5f9, 0.4, 0.1);
    const wbcCore = new THREE.Mesh(wbcCoreGeo, wbcCoreMat);
    wbcGroup.add(wbcCore);

    // Surface receptor proteins (12 antenna projections)
    const receptorGeo = new THREE.ConeGeometry(0.1, 0.4, 8);
    const receptorMat = getCellMaterial(0x38bdf8, 0.2, 0.4);
    for (let i = 0; i < 16; i++) {
      const receptor = new THREE.Mesh(receptorGeo, receptorMat);
      const phi = Math.acos(-1 + (2 * i) / 16);
      const theta = Math.sqrt(16 * Math.PI) * phi;
      const v = new THREE.Vector3(
        1.25 * Math.cos(theta) * Math.sin(phi),
        1.25 * Math.sin(theta) * Math.sin(phi),
        1.25 * Math.cos(phi)
      );
      receptor.position.copy(v);
      receptor.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
      wbcGroup.add(receptor);
    }
    masterGroup.add(wbcGroup);

    // D. Platelet (Thrombocyte) - Composite 6-part Model
    const plateletGroup = new THREE.Group();
    plateletGroup.name = 'platelet';
    plateletGroup.visible = false;

    const plBodyGeo = new THREE.SphereGeometry(0.85, 24, 24);
    plBodyGeo.scale(1.3, 0.6, 0.9);
    const plBodyMat = getCellMaterial(0xfbbf24, 0.35, 0.2);
    const plBody = new THREE.Mesh(plBodyGeo, plBodyMat);
    plateletGroup.add(plBody);

    // Pseudopodia extensions
    const pseudopodGeo = new THREE.CylinderGeometry(0.06, 0.14, 0.8, 12);
    for (let i = 0; i < 6; i++) {
      const pod = new THREE.Mesh(pseudopodGeo, plBodyMat);
      const angle = (i / 6) * Math.PI * 2;
      pod.position.set(Math.cos(angle) * 1.1, (Math.random() - 0.5) * 0.3, Math.sin(angle) * 0.9);
      pod.rotation.z = Math.cos(angle) * 0.8;
      pod.rotation.y = angle;
      plateletGroup.add(pod);
    }
    masterGroup.add(plateletGroup);

    // 8. Ambient Blood Plasma Flow Particle Field (InstancedMesh)
    const particleCount = isSoftwareGl ? 30 : 90;
    const pGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xff6666,
      roughness: 0.4,
      metalness: 0.1,
      transparent: true,
      opacity: 0.6,
    });
    const instancedParticles = new THREE.InstancedMesh(pGeo, pMat, particleCount);
    instancedParticles.frustumCulled = false;

    const dummy = new THREE.Object3D();
    const particlePositions: THREE.Vector3[] = [];
    const particleVelocities: THREE.Vector3[] = [];

    for (let i = 0; i < particleCount; i++) {
      const pos = new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 4
      );
      particlePositions.push(pos);
      particleVelocities.push(new THREE.Vector3((Math.random() * 0.4 + 0.3), (Math.random() - 0.5) * 0.1, 0));
      dummy.position.copy(pos);
      dummy.scale.setScalar(Math.random() * 0.8 + 0.4);
      dummy.updateMatrix();
      instancedParticles.setMatrixAt(i, dummy.matrix);
    }
    instancedParticles.instanceMatrix.needsUpdate = true;
    scene.add(instancedParticles);

    // 9. Pointer drag rotation interaction
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let targetRotY = 0;
    let targetRotX = 0.2;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      targetRotY += deltaX * 0.008;
      targetRotX += deltaY * 0.008;
      targetRotX = Math.max(-1.0, Math.min(1.0, targetRotX));
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 10. Resize handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 11. Damped Animation Loop with Software WebGL Guard
    let frameId = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      const delta = Math.min(clock.getDelta(), 0.1);
      const state = stateRef.current;

      // Update model visibility
      rbcGroup.visible = state.activeModel === 'rbc';
      hbGroup.visible = state.activeModel === 'hemoglobin';
      wbcGroup.visible = state.activeModel === 'leukocyte';
      plateletGroup.visible = state.activeModel === 'platelet';

      // Auto rotation
      if (state.isRotating && !isDragging) {
        targetRotY += delta * 0.7 * state.flowSpeed;
      }

      // Smooth exponential damping on model rotation
      masterGroup.rotation.y = THREE.MathUtils.damp(masterGroup.rotation.y, targetRotY, 8, delta);
      masterGroup.rotation.x = THREE.MathUtils.damp(masterGroup.rotation.x, targetRotX, 8, delta);

      // Subtle float breathing animation
      const elapsed = clock.getElapsedTime();
      masterGroup.position.y = Math.sin(elapsed * 1.5) * 0.12;

      // Explode / Separation inspect animation
      if (state.activeModel === 'hemoglobin') {
        const explodeFactor = state.isInspectMode ? 1.6 : 1.0;
        subunitPositions.forEach((basePos, idx) => {
          const mesh = hbGroup.children[idx * 2];
          const heme = hbGroup.children[idx * 2 + 1];
          if (mesh && heme) {
            const targetPos = basePos.clone().multiplyScalar(explodeFactor);
            mesh.position.lerp(targetPos, delta * 4);
            heme.position.lerp(targetPos.clone().multiplyScalar(1.2), delta * 4);
          }
        });
      }

      // Animate flowing plasma particles
      for (let i = 0; i < particleCount; i++) {
        const pos = particlePositions[i];
        const vel = particleVelocities[i];
        pos.x += vel.x * delta * state.flowSpeed * 2;
        if (pos.x > 4) {
          pos.x = -4;
          pos.y = (Math.random() - 0.5) * 4;
        }
        dummy.position.copy(pos);
        dummy.updateMatrix();
        instancedParticles.setMatrixAt(i, dummy.matrix);
      }
      instancedParticles.instanceMatrix.needsUpdate = true;

      // Render scene
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    // 12. Cleanup on unmount
    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      renderer.dispose();
      rbcGeo.dispose();
      rbcMainMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      pGeo.dispose();
      pMat.dispose();
      instancedParticles.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="clay-brutal-card relative w-full h-[520px] overflow-hidden select-none bg-[#18060a]">
      {/* 3D WebGL Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Left Spec Badge & Cellular Information */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none flex flex-col gap-1 max-w-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[rgba(24,24,27,0.92)] text-white text-xs font-extrabold border-2 border-white/25 shadow-[3px_3px_0px_#000]">
          <Sparkles className="w-3.5 h-3.5 text-red-400" />
          <span>Interactive 3D Hematology Viewport</span>
        </div>
        <p className="text-[11px] text-white/80 px-1 font-semibold leading-relaxed">
          Drag to inspect cellular anatomy. Select biological entities below to explore oxygen transport.
        </p>
      </div>

      {/* Unified Bottom Control Dock (Solid/RGBA Clay-Brutalist surface — zero backdrop-filter over WebGL) */}
      <div
        className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[94%] max-w-3xl transition-transform duration-300 ease-in-out ${
          isCollapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
        }`}
      >
        {/* Collapse / Expand Toggle Button */}
        <div className="flex justify-center -mb-px">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="px-4 py-1.5 rounded-t-xl bg-[rgba(24,24,27,0.96)] hover:bg-black text-white text-xs font-extrabold flex items-center gap-1.5 border-t-[2.5px] border-x-[2.5px] border-white/30 cursor-pointer transition"
          >
            {isCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show 3D Bio Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Collapse HUD</span>
              </>
            )}
          </button>
        </div>

        {/* Dock Controls Surface */}
        <div className="rounded-2xl p-3 sm:p-4 bg-[rgba(24,24,27,0.94)] text-white border-[2.5px] border-white/30 shadow-[4px_4px_0px_#000] space-y-3">
          {/* Row 1: Model Entity Tabs */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/60">Entity:</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => setActiveModel('rbc')}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold border-2 border-black transition cursor-pointer ${
                  activeModel === 'rbc'
                    ? 'bg-red-600 text-white shadow-[2px_2px_0px_#000]'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-white/80'
                }`}
              >
                Erythrocyte (RBC)
              </button>
              <button
                onClick={() => setActiveModel('hemoglobin')}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold border-2 border-black transition cursor-pointer ${
                  activeModel === 'hemoglobin'
                    ? 'bg-red-600 text-white shadow-[2px_2px_0px_#000]'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-white/80'
                }`}
              >
                Hemoglobin Tetramer
              </button>
              <button
                onClick={() => setActiveModel('leukocyte')}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold border-2 border-black transition cursor-pointer ${
                  activeModel === 'leukocyte'
                    ? 'bg-sky-600 text-white shadow-[2px_2px_0px_#000]'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-white/80'
                }`}
              >
                Leukocyte (WBC)
              </button>
              <button
                onClick={() => setActiveModel('platelet')}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold border-2 border-black transition cursor-pointer ${
                  activeModel === 'platelet'
                    ? 'bg-amber-500 text-black shadow-[2px_2px_0px_#000]'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-white/80'
                }`}
              >
                Thrombocyte
              </button>
            </div>
          </div>

          {/* Row 2: Secondary Controls */}
          <div className="pt-2 border-t-2 border-white/15 flex items-center justify-between flex-wrap gap-3 text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsRotating(!isRotating)}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-white/20 transition cursor-pointer"
                title={isRotating ? 'Pause Rotation' : 'Resume Rotation'}
              >
                {isRotating ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white" />}
              </button>
              <button
                onClick={() => {
                  setFlowSpeed(1.0);
                  setIsRotating(true);
                }}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-white/20 transition cursor-pointer"
                title="Reset Flow"
              >
                <RotateCcw className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase font-extrabold text-white/50">Finish:</span>
              <button
                onClick={() => setMaterialMode('pbr')}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  materialMode === 'pbr' ? 'bg-white text-black' : 'text-white/70 hover:text-white'
                }`}
              >
                PBR Gloss
              </button>
              <button
                onClick={() => setMaterialMode('translucent')}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  materialMode === 'translucent' ? 'bg-white text-black' : 'text-white/70 hover:text-white'
                }`}
              >
                Membrane
              </button>
              <button
                onClick={() => setMaterialMode('wireframe')}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  materialMode === 'wireframe' ? 'bg-white text-black' : 'text-white/70 hover:text-white'
                }`}
              >
                Matrix
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-extrabold text-white/50">Speed:</span>
              <input
                type="range"
                min="0.2"
                max="2.5"
                step="0.1"
                value={flowSpeed}
                onChange={(e) => setFlowSpeed(parseFloat(e.target.value))}
                className="w-20 accent-red-500 cursor-pointer"
              />
              <span className="text-[10px] font-mono tabular-nums text-white/90">{flowSpeed.toFixed(1)}x</span>
            </div>

            {activeModel === 'hemoglobin' && (
              <button
                onClick={() => setIsInspectMode(!isInspectMode)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1 transition cursor-pointer ${
                  isInspectMode ? 'bg-amber-400 text-black' : 'bg-zinc-800 text-amber-300 hover:bg-zinc-700'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{isInspectMode ? 'Contract' : 'Explode Heme'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
