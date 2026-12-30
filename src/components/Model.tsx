"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
} from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import {
  useFBX,
  useProgress,
  PerspectiveCamera,
  OrbitControls,
  Environment,
  ContactShadows,
  Plane,
  Grid,
} from "@react-three/drei";
import * as THREE from "three";
import ErrorBoundary from "@components/Error";
import {
  exportFbxWithAssets,
  type ExportProgress,
} from "@utils/exportFbx";
import classNames from "classnames";
import {
  RiDownloadLine,
  RiCameraLine,
  RiFullscreenLine,
  RiRestartLine,
  RiPlayLine,
  RiPauseLine,
  RiRefreshLine,
  RiGridLine,
  RiShapeLine,
  RiInformationLine,
} from "react-icons/ri";

const floor_width = 100;
const floor_color = "#4A4845";
const skybox_color = "#CFCFCF";
const color_black = new THREE.Color("black");
const float_gap = 1;

interface ModelViewerProps {
  path: string;
  name?: string;
  float?: boolean;
}

interface ModelStats {
  triangles: number;
  meshes: number;
  textures: number;
  animations: number;
}

export default function Scene({
  path,
  name,
  float,
}: ModelViewerProps): JSX.Element {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // State lifted from SceneContent so toolbar (outside Canvas) can access it
  const [autoRotate, setAutoRotate] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [selectedAnimation, setSelectedAnimation] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [modelStats, setModelStats] = useState<ModelStats | null>(null);
  const [loadedModel, setLoadedModel] = useState<THREE.Group | null>(null);
  const [animations, setAnimations] = useState<THREE.AnimationClip[]>([]);

  // Refs for imperative handles into the Canvas
  const screenshotRef = useRef<(() => void) | null>(null);
  const resetCameraRef = useRef<(() => void) | null>(null);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleModelLoad = useCallback(
    (group: THREE.Group, anims: THREE.AnimationClip[]) => {
      setLoadedModel(group);
      setAnimations(anims);

      let triangles = 0;
      let meshes = 0;
      const textureSet = new Set<string>();

      group.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          meshes++;
          const geometry = child.geometry;
          if (geometry) {
            const index = geometry.getIndex();
            const position = geometry.getAttribute("position");
            if (index) {
              triangles += index.count / 3;
            } else if (position) {
              triangles += position.count / 3;
            }
          }

          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];
          for (const mat of materials) {
            if (!mat) continue;
            for (const key of Object.keys(mat)) {
              const val = (mat as unknown as Record<string, unknown>)[key];
              if (val instanceof THREE.Texture) {
                const source = val.source?.data as unknown;
                if (source instanceof HTMLImageElement && source.src) {
                  textureSet.add(source.src);
                }
              }
            }
          }
        }
      });

      setModelStats({
        triangles: Math.round(triangles),
        meshes,
        textures: textureSet.size,
        animations: anims.length,
      });
    },
    [],
  );

  return (
    <ErrorBoundary>
      <div
        ref={containerRef}
        className={classNames("relative w-full h-full", {
          "fixed inset-0 z-[9999] bg-grey-dark": isFullscreen,
        })}
      >
        <Canvas
          style={{ cursor: "grab" }}
          gl={{ preserveDrawingBuffer: true, antialias: true }}
          shadows="percentage"
        >
          <PerspectiveCamera makeDefault position={[0, 1, 10]} zoom={4} />
          <SceneContent
            path={path}
            autoRotate={autoRotate}
            showGrid={showGrid}
            wireframe={wireframe}
            selectedAnimation={selectedAnimation}
            isPlaying={isPlaying}
            animationSpeed={animationSpeed}
            onLoad={handleModelLoad}
            screenshotRef={screenshotRef}
            resetCameraRef={resetCameraRef}
            name={name}
            float={float}
          />
        </Canvas>

        <LoaderOverlay />

        {/* Toolbar - regular HTML outside Canvas */}
        <div className="absolute top-4 right-4 z-50 flex gap-2">
          <ToolbarButton
            onClick={() => screenshotRef.current?.()}
            title="Take screenshot"
          >
            <RiCameraLine size={18} />
          </ToolbarButton>

          <ExportButton path={path} model={loadedModel} name={name} />

          <ToolbarButton onClick={toggleFullscreen} title="Toggle fullscreen">
            <RiFullscreenLine size={18} />
          </ToolbarButton>
        </div>

        {/* Bottom-left controls */}
        <div className="absolute bottom-4 left-4 z-50 flex flex-col gap-2">
          <div className="flex gap-2">
            <ToolbarButton
              active={autoRotate}
              onClick={() => setAutoRotate(!autoRotate)}
              title="Toggle auto-rotate"
            >
              <RiRefreshLine size={18} />
            </ToolbarButton>
            <ToolbarButton
              active={showGrid}
              onClick={() => setShowGrid(!showGrid)}
              title="Toggle grid"
            >
              <RiGridLine size={18} />
            </ToolbarButton>
            <ToolbarButton
              active={wireframe}
              onClick={() => setWireframe(!wireframe)}
              title="Toggle wireframe"
            >
              <RiShapeLine size={18} />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => resetCameraRef.current?.()}
              title="Reset camera"
            >
              <RiRestartLine size={18} />
            </ToolbarButton>
          </div>

          {modelStats && <ModelStatsDisplay stats={modelStats} />}
        </div>

        {/* Bottom-center animation controls */}
        {animations.length > 0 && loadedModel && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-50">
            <AnimationControls
              animations={animations}
              selectedAnimation={selectedAnimation}
              setSelectedAnimation={setSelectedAnimation}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              animationSpeed={animationSpeed}
              setAnimationSpeed={setAnimationSpeed}
            />
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

interface SceneContentProps {
  path: string;
  name?: string;
  autoRotate: boolean;
  showGrid: boolean;
  wireframe: boolean;
  selectedAnimation: number;
  isPlaying: boolean;
  animationSpeed: number;
  onLoad: (group: THREE.Group, animations: THREE.AnimationClip[]) => void;
  screenshotRef: React.MutableRefObject<(() => void) | null>;
  resetCameraRef: React.MutableRefObject<(() => void) | null>;
  float?: boolean;
}

function SceneContent({
  path,
  name,
  autoRotate,
  showGrid,
  wireframe,
  selectedAnimation,
  isPlaying,
  animationSpeed,
  onLoad,
  screenshotRef,
  resetCameraRef,
  float,
}: SceneContentProps): JSX.Element {
  const { gl, scene, camera } = useThree();
  const orbitControlsRef = useRef<React.ElementRef<typeof OrbitControls>>(null);
  const framedRef = useRef<THREE.Group | null>(null);

  // Expose screenshot function to parent
  useEffect(() => {
    screenshotRef.current = () => {
      gl.render(scene, camera);
      const dataUrl = gl.domElement.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = name
        ? `${name.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.png`
        : "model_screenshot.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    return () => {
      screenshotRef.current = null;
    };
  }, [gl, scene, camera, name, screenshotRef]);

  // Expose reset camera function to parent
  useEffect(() => {
    resetCameraRef.current = () => {
      orbitControlsRef.current?.reset();
    };
    return () => {
      resetCameraRef.current = null;
    };
  }, [resetCameraRef]);

  // Frame the camera on the model's bounding sphere once it loads
  const handleLoad = useCallback(
    (group: THREE.Group, anims: THREE.AnimationClip[]) => {
      onLoad(group, anims);

      if (!float || framedRef.current === group) return;
      framedRef.current = group;

      const box = new THREE.Box3().setFromObject(group);
      const center = box.getCenter(new THREE.Vector3());
      const sphere = box.getBoundingSphere(new THREE.Sphere());

      const cam = camera as THREE.PerspectiveCamera;
      const fitFov =
        2 * Math.atan(Math.tan((cam.fov * Math.PI) / 360) / cam.zoom);
      const distance = (sphere.radius / Math.sin(fitFov / 2)) * 1.2;

      const controls = orbitControlsRef.current;
      const direction = cam.position
        .clone()
        .sub(controls?.target ?? new THREE.Vector3());
      if (direction.lengthSq() === 0) direction.set(0, 0.2, 1);
      direction.normalize();

      cam.position.copy(center).addScaledVector(direction, distance);
      cam.near = Math.max(distance / 100, 0.01);
      cam.far = distance * 100;
      cam.updateProjectionMatrix();

      if (controls) {
        controls.target.copy(center);
        controls.update();
        controls.saveState();
      }
    },
    [onLoad, float, camera],
  );

  return (
    <>
      <OrbitControls
        ref={orbitControlsRef}
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        autoRotate={autoRotate}
        autoRotateSpeed={2}
        makeDefault
      />

      <group position={[0, -1, 0]}>
        <Suspense fallback={null}>
          {/* Three-point lighting setup */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[5, 10, 5]}
            intensity={1.2}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <directionalLight position={[-5, 5, -5]} intensity={0.5} />
          <directionalLight position={[0, -5, 5]} intensity={0.3} />

          <Environment background={false} preset="studio" />
          <Skybox />

          <Model
            path={path}
            wireframe={wireframe}
            selectedAnimation={selectedAnimation}
            isPlaying={isPlaying}
            animationSpeed={animationSpeed}
            onLoad={handleLoad}
            float={float}
          />

          <ContactShadows
            position={[0, 0, 0]}
            opacity={0.5}
            scale={10}
            blur={2}
            far={10}
            rotation={[Math.PI / 2, 0, 0]}
          />

          {showGrid && (
            <Grid
              position={[0, -0.01, 0]}
              args={[floor_width, floor_width]}
              cellSize={1}
              cellThickness={0.5}
              cellColor="#6a6863"
              sectionSize={5}
              sectionThickness={1}
              sectionColor="#8a8883"
              fadeDistance={50}
              fadeStrength={1}
              infiniteGrid
            />
          )}

          <Plane
            args={[floor_width, floor_width]}
            position={[0, -0.02, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <meshStandardMaterial
              attach="material"
              color={floor_color}
              transparent
              opacity={showGrid ? 0.3 : 1}
            />
          </Plane>
        </Suspense>
      </group>
    </>
  );
}

function ToolbarButton({
  children,
  onClick,
  title,
  active = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  active?: boolean;
  disabled?: boolean;
}): JSX.Element {
  return (
    <button
      className={classNames(
        "btn !p-2 backdrop-blur-sm",
        { active, "opacity-50 cursor-not-allowed": disabled },
      )}
      onClick={onClick}
      title={title}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

function ModelStatsDisplay({ stats }: { stats: ModelStats }): JSX.Element {
  const [show, setShow] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <ToolbarButton
        active={show}
        onClick={() => setShow(!show)}
        title="Toggle model info"
      >
        <RiInformationLine size={18} />
      </ToolbarButton>

      {show && (
        <div className="bg-grey-dark/90 bordered p-3 text-xs text-beige-text backdrop-blur-sm">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <span className="text-beige-inactive">Triangles:</span>
            <span className="text-right">
              {stats.triangles.toLocaleString()}
            </span>
            <span className="text-beige-inactive">Meshes:</span>
            <span className="text-right">{stats.meshes}</span>
            <span className="text-beige-inactive">Textures:</span>
            <span className="text-right">{stats.textures}</span>
            <span className="text-beige-inactive">Animations:</span>
            <span className="text-right">{stats.animations}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function ExportButton({
  path,
  model,
  name,
}: {
  path: string;
  model: THREE.Group | null;
  name?: string;
}): JSX.Element {
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(
    null,
  );
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = useCallback(async () => {
    if (!model || isExporting) return;

    setIsExporting(true);
    setExportProgress({
      stage: "fetching-fbx",
      current: 0,
      total: 1,
      message: "Starting export...",
    });

    try {
      await exportFbxWithAssets(
        path,
        model,
        (progress) => {
          setExportProgress(progress);
        },
        name,
      );

      setTimeout(() => {
        setExportProgress(null);
        setIsExporting(false);
      }, 2000);
    } catch (error) {
      console.error("Export failed:", error);
      setExportProgress({
        stage: "error",
        current: 0,
        total: 1,
        message: error instanceof Error ? error.message : "Export failed",
      });
      setTimeout(() => {
        setExportProgress(null);
        setIsExporting(false);
      }, 3000);
    }
  }, [path, model, isExporting, name]);

  return (
    <>
      <ToolbarButton
        onClick={handleExport}
        title="Export FBX with textures (ZIP)"
        disabled={!model || isExporting}
      >
        <RiDownloadLine
          size={18}
          className={isExporting ? "animate-bounce" : ""}
        />
      </ToolbarButton>

      {/* Export progress overlay */}
      {exportProgress && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-grey-dark bordered-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-xl text-beige mb-4 text-center">
              {exportProgress.stage === "done"
                ? "Export Complete!"
                : exportProgress.stage === "error"
                  ? "Export Failed"
                  : "Exporting Model..."}
            </h3>

            <p className="text-sm text-beige-text text-center mb-4">
              {exportProgress.message}
            </p>

            {exportProgress.stage !== "done" &&
              exportProgress.stage !== "error" && (
                <div className="w-full h-2 bg-grey-foreground bordered overflow-hidden">
                  <div
                    className="h-full bg-beige transition-[width] duration-300"
                    style={{
                      width: `${
                        exportProgress.total > 0
                          ? (exportProgress.current / exportProgress.total) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              )}

            {exportProgress.stage === "error" && (
              <p className="text-xs text-red-300 text-center mt-2">
                Please try again or contact support if the issue persists.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function Model({
  path,
  wireframe,
  selectedAnimation,
  isPlaying,
  animationSpeed,
  onLoad,
  float,
}: {
  path: string;
  wireframe: boolean;
  selectedAnimation: number;
  isPlaying: boolean;
  animationSpeed: number;
  onLoad: (group: THREE.Group, animations: THREE.AnimationClip[]) => void;
  float?: boolean;
}): JSX.Element {
  const fbx = useFBX(path);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<THREE.AnimationAction[]>([]);
  const currentActionRef = useRef<THREE.AnimationAction | null>(null);
  const layoutRef = useRef<{
    fbx: THREE.Group;
    position: THREE.Vector3;
  } | null>(null);

  const animations = useMemo(() => fbx.animations || [], [fbx]);

  // Setup model on load
  useEffect(() => {
    if (!fbx) return;

    fbx.visible = true;

    fbx.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];

        for (const mat of materials) {
          if (mat) {
            (mat as THREE.MeshStandardMaterial).emissive = color_black;
            (mat as THREE.MeshStandardMaterial).wireframe = wireframe;
            mat.needsUpdate = true;
          }
        }
      }
    });

    // Float above the ground and center horizontally. Computed once per
    // model and re-applied absolutely so effect re-runs stay idempotent.
    if (float) {
      if (layoutRef.current?.fbx !== fbx) {
        fbx.updateWorldMatrix(true, true);
        const box = new THREE.Box3().setFromObject(fbx);
        const center = box.getCenter(new THREE.Vector3());
        const parentPosition = new THREE.Vector3();
        fbx.parent?.getWorldPosition(parentPosition);

        layoutRef.current = {
          fbx,
          position: new THREE.Vector3(
            fbx.position.x - center.x,
            fbx.position.y + (parentPosition.y + float_gap - box.min.y),
            fbx.position.z - center.z,
          ),
        };
      }
      fbx.position.copy(layoutRef.current!.position);
    }

    if (animations.length > 0) {
      mixerRef.current = new THREE.AnimationMixer(fbx);
      actionsRef.current = animations.map((clip) =>
        mixerRef.current!.clipAction(clip),
      );

      if (actionsRef.current.length > 0) {
        currentActionRef.current = actionsRef.current[0];
        currentActionRef.current.play();
      }
    }

    onLoad(fbx, animations);

    return () => {
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
        mixerRef.current.uncacheRoot(fbx);
        mixerRef.current = null;
      }
      actionsRef.current = [];
      currentActionRef.current = null;
    };
  }, [fbx, animations, onLoad, wireframe]);

  // Update wireframe when it changes
  useEffect(() => {
    if (!fbx) return;
    fbx.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];
        for (const mat of materials) {
          if (mat) {
            (mat as THREE.MeshStandardMaterial).wireframe = wireframe;
            mat.needsUpdate = true;
          }
        }
      }
    });
  }, [wireframe, fbx]);

  // Handle animation selection
  useEffect(() => {
    if (!actionsRef.current.length) return;

    if (currentActionRef.current) {
      currentActionRef.current.stop();
    }

    const action = actionsRef.current[selectedAnimation];
    if (action) {
      action.reset();
      action.play();
      action.paused = !isPlaying;
      currentActionRef.current = action;
    }
  }, [selectedAnimation, isPlaying]);

  // Handle play/pause
  useEffect(() => {
    if (currentActionRef.current) {
      currentActionRef.current.paused = !isPlaying;
    }
  }, [isPlaying]);

  // Handle animation speed
  useEffect(() => {
    if (mixerRef.current) {
      mixerRef.current.timeScale = animationSpeed;
    }
  }, [animationSpeed]);

  useFrame((_, delta) => {
    mixerRef.current?.update(delta);
  });

  return <primitive key={path} object={fbx} dispose={null} />;
}

function LoaderOverlay(): JSX.Element | null {
  const { active, progress } = useProgress();

  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 text-beige">
        <div className="w-64 h-2 bg-grey-dark bordered overflow-hidden">
          <div
            className="h-full bg-beige transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-sm">{Math.round(progress)}% loaded</span>
      </div>
    </div>
  );
}

function Skybox() {
  const { scene } = useThree();
  scene.background = new THREE.Color(skybox_color);
  return null;
}

interface AnimationControlsProps {
  animations: THREE.AnimationClip[];
  selectedAnimation: number;
  setSelectedAnimation: (v: number) => void;
  isPlaying: boolean;
  setIsPlaying: (v: boolean) => void;
  animationSpeed: number;
  setAnimationSpeed: (v: number) => void;
}

function AnimationControls({
  animations,
  selectedAnimation,
  setSelectedAnimation,
  isPlaying,
  setIsPlaying,
  animationSpeed,
  setAnimationSpeed,
}: AnimationControlsProps): JSX.Element {
  return (
    <div className="bg-grey-dark/90 bordered p-3 backdrop-blur-sm flex items-center gap-3">
      <ToolbarButton
        onClick={() => setIsPlaying(!isPlaying)}
        title={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? <RiPauseLine size={18} /> : <RiPlayLine size={18} />}
      </ToolbarButton>

      {animations.length > 1 && (
        <select
          className="bg-grey-foreground text-beige text-sm px-2 py-1 border border-beige-inactive"
          value={selectedAnimation}
          onChange={(e) => setSelectedAnimation(Number(e.target.value))}
        >
          {animations.map((clip, index) => (
            <option key={index} value={index}>
              {clip.name || `Animation ${index + 1}`}
            </option>
          ))}
        </select>
      )}

      <div className="flex items-center gap-2">
        <span className="text-xs text-beige-inactive">Speed:</span>
        <input
          type="range"
          min="0.1"
          max="2"
          step="0.1"
          value={animationSpeed}
          onChange={(e) => setAnimationSpeed(Number(e.target.value))}
          className="w-20"
        />
        <span className="text-xs text-beige w-8">{animationSpeed}x</span>
      </div>
    </div>
  );
}
