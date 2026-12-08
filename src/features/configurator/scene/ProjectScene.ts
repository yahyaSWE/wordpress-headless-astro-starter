import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CubicBezierCurve3,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SLOT_COUNT } from '../engine/rules';
import type { BlockColor, ProjectTypeId, TierId } from '../types';
import type { ScenePalette } from './palette';
import { drawScreen, SCREEN_SIZE, screenKind, type ScreenKind, type ScreenTile } from './screens';
import { createCanvas, createModuleTexture, toTexture } from './textures';

/** What the scene needs to draw one selected feature. */
export interface SceneFeature {
  id: string;
  label: string;
  tier: TierId;
  tierLabel: string;
  color: BlockColor;
  slot: number;
}

export interface SceneCallbacks {
  onSelect: (id: string | null) => void;
  onMove: (id: string, slot: number) => void;
}

interface DeviceDims {
  /** Half width and half height of the screen body, and its centre height. */
  hw: number;
  hh: number;
  cy: number;
}

const DEVICE: Record<ScreenKind, DeviceDims> = {
  monitor: { hw: 1.72, hh: 1.1, cy: 1.85 },
  phone: { hw: 0.65, hh: 1.31, cy: 1.55 },
};

const CAMERA: Record<ScreenKind, { position: Vector3; target: Vector3 }> = {
  monitor: { position: new Vector3(1.2, 2.9, 8.1), target: new Vector3(0, 1.95, 0) },
  phone: { position: new Vector3(0.9, 2.5, 6.4), target: new Vector3(0, 1.75, 0) },
};

const CARD = { width: 1.3, height: 0.62 };
const TIER_SCALE: Record<TierId, number> = { bas: 1, pro: 1.1, enterprise: 1.2 };
const TIER_LEVEL: Record<TierId, number> = { bas: 1, pro: 2, enterprise: 3 };
const WIRE_RADIUS: Record<TierId, number> = { bas: 0.03, pro: 0.042, enterprise: 0.056 };
const GROW_SECONDS = 0.8;
const DRAG_THRESHOLD_PX = 5;

/** Slot positions around the device. Even slots on the left, odd on the right. */
function slotPosition(slot: number, d: DeviceDims): Vector3 {
  const side = slot % 2 === 0 ? -1 : 1;
  switch (Math.floor(slot / 2)) {
    case 0:
      return new Vector3(side * (d.hw + 1.1), d.cy + d.hh * 0.2, 0.35);
    case 1:
      return new Vector3(side * (d.hw + 0.95), d.cy + d.hh * 0.95, -0.2);
    case 2:
      return new Vector3(side * (d.hw + 1.1), d.cy - d.hh * 0.6, 0.55);
    case 3:
      return new Vector3(side * Math.max(0.85, d.hw * 0.55), d.cy + d.hh + 0.75, -0.8);
    default:
      return new Vector3(side * (d.hw + 0.35), 0.45, 1.5);
  }
}

/**
 * Wire path from the device edge nearest the slot to the module card: out of
 * the side, top or bottom edge, sagging a little, into the card's inner edge.
 */
function wirePoints(slot: number, card: Vector3, cardScale: number, d: DeviceDims, depth: number): [Vector3, Vector3, Vector3, Vector3] {
  const side = slot % 2 === 0 ? -1 : 1;
  const row = Math.floor(slot / 2);
  const back = -depth * 0.3;
  if (row === 3) {
    const start = new Vector3(side * Math.min(d.hw * 0.5, 0.8), d.cy + d.hh - 0.04, back);
    const end = card.clone().add(new Vector3(0, -(CARD.height / 2) * cardScale * 0.8, -0.02));
    return [start, start.clone().add(new Vector3(0, 0.45, -0.1)), end.clone().add(new Vector3(0, -0.45, 0)), end];
  }
  if (row === 4) {
    const start = new Vector3(side * Math.min(d.hw - 0.25, 0.9), d.cy - d.hh + 0.04, back);
    const end = card.clone().add(new Vector3(0, (CARD.height / 2) * cardScale * 0.8, -0.02));
    return [start, start.clone().add(new Vector3(0, -0.45, 0.35)), end.clone().add(new Vector3(0, 0.5, -0.25)), end];
  }
  const clampY = Math.max(d.cy - d.hh + 0.2, Math.min(d.cy + d.hh - 0.2, card.y));
  const start = new Vector3(side * (d.hw - 0.02), clampY, back);
  const end = card.clone().add(new Vector3(-side * (CARD.width / 2) * cardScale * 0.92, 0, -0.02));
  return [start, start.clone().add(new Vector3(side * 0.6, -0.22, 0)), end.clone().add(new Vector3(-side * 0.6, -0.22, 0)), end];
}

const easeOutBack = (t: number) => {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

interface ModuleState {
  feature: SceneFeature;
  group: Group;
  card: Mesh<PlaneGeometry, MeshStandardMaterial>;
  backing: Mesh<RoundedBoxGeometry, MeshStandardMaterial>;
  textureKey: string;
  wire: Mesh<TubeGeometry, MeshStandardMaterial>;
  curve: CubicBezierCurve3;
  builtEnd: Vector3;
  builtStart: Vector3;
  pulse: Mesh<SphereGeometry, MeshBasicMaterial>;
  base: Vector3;
  age: number;
  removing: boolean;
  phase: number;
}

interface Device {
  kind: ScreenKind;
  dims: DeviceDims;
  group: Group;
  screen: Mesh<PlaneGeometry, MeshBasicMaterial>;
  context: CanvasRenderingContext2D;
  texture: CanvasTexture;
  depth: number;
}

/**
 * Three.js scene of a configured project: a monitor or phone in the middle
 * whose screen shows every selected feature, with one module card per feature
 * wired to the device. Modules can be selected and dragged to other slots; the
 * owner (React) keeps the state and calls setProject().
 */
export class ProjectScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(36, 1, 0.1, 100);
  private readonly controls: OrbitControls;
  private readonly raycaster = new Raycaster();
  private readonly modules = new Map<string, ModuleState>();
  private readonly disposables: { dispose: () => void }[] = [];
  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;
  private readonly ghost: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private device: Device | undefined;
  private deviceAge = 0;
  private type: ProjectTypeId | undefined;
  private features: SceneFeature[] = [];
  private tiles: ScreenTile[] = [];
  private selectedId: string | null = null;
  private frame = 0;
  private lastTime = 0;
  private elapsed = 0;
  private visible = true;
  private pointer: { id: string | null; x: number; y: number; dragging: boolean; plane: Plane } | undefined;
  private dropSlot: number | undefined;

  constructor(
    private readonly container: HTMLElement,
    private readonly palette: ScenePalette,
    private readonly callbacks: SceneCallbacks,
    private readonly reducedMotion: boolean,
  ) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.minDistance = 4.5;
    this.controls.maxDistance = 14;
    // Keep the screen readable: the camera stays in front of the device.
    this.controls.minAzimuthAngle = -1.0;
    this.controls.maxAzimuthAngle = 1.0;
    this.controls.minPolarAngle = 0.85;
    this.controls.maxPolarAngle = 1.55;
    this.placeCamera('monitor');

    this.buildStage();
    this.ghost = this.track(
      new Mesh(
        new PlaneGeometry(CARD.width, CARD.height),
        new MeshBasicMaterial({ color: palette.primary, transparent: true, opacity: 0.25, depthWrite: false }),
      ),
    );
    this.ghost.visible = false;
    this.scene.add(this.ghost);

    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointercancel', this.handlePointerUp);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.visible = entry?.isIntersecting ?? true;
      if (this.visible) this.start();
    });
    this.intersectionObserver.observe(container);
    this.resize();
    this.start();
  }

  /** Shows the device for the type and one wired module per feature. */
  setProject(type: ProjectTypeId | null, features: SceneFeature[]): void {
    if (type && type !== this.type) {
      this.type = type;
      // Modules belong to one device; a new type starts from scratch.
      for (const state of this.modules.values()) this.destroyModule(state);
      this.modules.clear();
      this.buildDevice(screenKind(type));
    }
    this.features = type ? features : [];
    const ids = new Set(this.features.map((feature) => feature.id));

    for (const state of this.modules.values()) {
      if (!ids.has(state.feature.id) && !state.removing) state.removing = true;
    }
    for (const feature of this.features) {
      const existing = this.modules.get(feature.id);
      if (existing && !existing.removing) {
        existing.feature = feature;
        this.refreshModule(existing);
      } else {
        if (existing) {
          this.destroyModule(existing);
          this.modules.delete(feature.id);
        }
        this.modules.set(feature.id, this.createModule(feature));
      }
    }
    this.paintScreen();
  }

  setSelected(id: string | null): void {
    this.selectedId = id;
    for (const state of this.modules.values()) this.refreshModule(state);
    this.paintScreen();
  }

  dispose(): void {
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('pointercancel', this.handlePointerUp);
    for (const state of this.modules.values()) this.destroyModule(state);
    this.disposeDevice();
    this.disposables.forEach((item) => item.dispose());
    this.controls.dispose();
    this.renderer.dispose();
    canvas.remove();
  }

  // --- Building ---------------------------------------------------------

  /** Registers a mesh's geometry and materials for disposal with the scene. */
  private track<T extends Mesh>(mesh: T): T {
    this.disposables.push(mesh.geometry);
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material: Material) => this.disposables.push(material));
    return mesh;
  }

  private placeCamera(kind: ScreenKind): void {
    this.camera.position.copy(CAMERA[kind].position);
    this.controls.target.copy(CAMERA[kind].target);
    this.controls.update();
  }

  private buildStage(): void {
    this.scene.add(new HemisphereLight(0xffffff, new Color(this.palette.muted), 2.0));
    const sun = new DirectionalLight(0xffffff, 1.8);
    sun.position.set(3, 9, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const floor = this.track(new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: 0.14 })));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
  }

  private disposeDevice(): void {
    if (!this.device) return;
    this.scene.remove(this.device.group);
    this.device.group.traverse((object) => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        (Array.isArray(object.material) ? object.material : [object.material]).forEach((material: Material) => material.dispose());
      }
    });
    this.device.texture.dispose();
    this.device = undefined;
  }

  private buildDevice(kind: ScreenKind): void {
    this.disposeDevice();
    const dims = DEVICE[kind];
    const group = new Group();
    const body = new MeshStandardMaterial({ color: this.palette.ink, roughness: 0.45, metalness: 0.1 });
    const add = (mesh: Mesh) => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    const { width, height } = SCREEN_SIZE[kind];
    const { canvas, context } = createCanvas(width, height);
    const texture = toTexture(canvas);
    // A lit display: unaffected by scene light and tone mapping.
    const screen = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: texture, toneMapped: false }));
    group.add(screen);

    let depth: number;
    let border: number;
    if (kind === 'monitor') {
      depth = 0.14;
      border = 0.16;
      add(new Mesh(new RoundedBoxGeometry(dims.hw * 2, dims.hh * 2, depth, 4, 0.06), body)).position.y = dims.cy;
      add(new Mesh(new RoundedBoxGeometry(1.6, 1.0, 0.22, 4, 0.08), body)).position.set(0, dims.cy - 0.1, -0.14);
      const neckHeight = dims.cy - dims.hh + 0.25;
      add(new Mesh(new BoxGeometry(0.28, neckHeight, 0.1), body)).position.set(0, neckHeight / 2 + 0.05, -0.2);
      add(new Mesh(new RoundedBoxGeometry(1.4, 0.06, 0.75, 3, 0.03), body)).position.set(0, 0.03, -0.15);
    } else {
      depth = 0.13;
      border = 0.12;
      add(new Mesh(new RoundedBoxGeometry(dims.hw * 2, dims.hh * 2, depth, 6, 0.16), body)).position.y = dims.cy;
      add(new Mesh(new RoundedBoxGeometry(1.0, 0.24, 0.55, 3, 0.06), body)).position.set(0, 0.12, -0.05);
    }
    const screenWidth = dims.hw * 2 - border;
    screen.scale.set(screenWidth, screenWidth / (width / height), 1);
    screen.position.set(0, dims.cy, depth / 2 + 0.002);

    this.scene.add(group);
    this.device = { kind, dims, group, screen, context, texture, depth };
    this.deviceAge = this.reducedMotion ? 1 : 0;
    this.placeCamera(kind);
  }

  private paintScreen(): void {
    const device = this.device;
    if (!device || !this.type) return;
    const features = this.features
      .filter((feature) => !this.modules.get(feature.id)?.removing)
      .map((feature) => ({ id: feature.id, label: feature.label, tier: feature.tier, color: this.palette.blocks[feature.color] }));
    this.tiles = drawScreen(device.context, this.type, features, this.selectedId, this.palette);
    device.texture.needsUpdate = true;
  }

  private createModule(feature: SceneFeature): ModuleState {
    const group = new Group();
    const card = new Mesh(
      new PlaneGeometry(CARD.width, CARD.height),
      new MeshStandardMaterial({ transparent: true, alphaTest: 0.5, roughness: 0.7 }),
    );
    card.position.z = 0.032;
    card.userData.moduleId = feature.id;
    const backing = new Mesh(
      new RoundedBoxGeometry(CARD.width - 0.03, CARD.height - 0.03, 0.06, 3, 0.1),
      new MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }),
    );
    backing.castShadow = true;
    backing.userData.moduleId = feature.id;
    group.add(backing, card);

    const base = this.slotFor(feature.slot);
    group.position.copy(base);
    group.scale.setScalar(0.001);
    this.scene.add(group);

    const curve = new CubicBezierCurve3(new Vector3(), new Vector3(), new Vector3(), new Vector3());
    const wire = new Mesh(
      new TubeGeometry(curve, 4, 0.01, 4),
      new MeshStandardMaterial({ color: this.palette.blocks[feature.color], roughness: 0.35 }),
    );
    wire.castShadow = true;
    this.scene.add(wire);

    const pulse = new Mesh(new SphereGeometry(0.055, 12, 8), new MeshBasicMaterial({ color: this.palette.marker, toneMapped: false }));
    pulse.visible = false;
    this.scene.add(pulse);

    const state: ModuleState = {
      feature,
      group,
      card,
      backing,
      textureKey: '',
      wire,
      curve,
      builtEnd: new Vector3(Infinity, 0, 0),
      builtStart: new Vector3(Infinity, 0, 0),
      pulse,
      base,
      age: this.reducedMotion ? GROW_SECONDS : 0,
      removing: false,
      phase: Math.random(),
    };
    this.refreshModule(state);
    return state;
  }

  /** Updates texture, colors and slot after a feature or selection change. */
  private refreshModule(state: ModuleState): void {
    const { feature } = state;
    const selected = feature.id === this.selectedId;
    const key = `${feature.label}|${feature.tier}|${selected}`;
    if (key !== state.textureKey) {
      state.card.material.map?.dispose();
      state.card.material.map = createModuleTexture(
        feature.label,
        feature.tierLabel,
        TIER_LEVEL[feature.tier],
        this.palette.blocks[feature.color],
        selected,
        this.palette,
      );
      state.card.material.needsUpdate = true;
      state.textureKey = key;
      state.builtEnd.set(Infinity, 0, 0); // the wire's thickness may have changed
    }
    state.wire.material.emissive.set(selected ? this.palette.blocks[feature.color] : '#000000');
    state.wire.material.emissiveIntensity = selected ? 0.6 : 0;
    if (!this.isDragging(feature.id)) state.base.copy(this.slotFor(feature.slot));
  }

  private slotFor(slot: number): Vector3 {
    return slotPosition(slot, this.device?.dims ?? DEVICE.monitor);
  }

  private destroyModule(state: ModuleState): void {
    this.scene.remove(state.group, state.wire, state.pulse);
    state.card.geometry.dispose();
    state.card.material.map?.dispose();
    state.card.material.dispose();
    state.backing.geometry.dispose();
    state.backing.material.dispose();
    state.wire.geometry.dispose();
    state.wire.material.dispose();
    state.pulse.geometry.dispose();
    state.pulse.material.dispose();
  }

  /** Rebuilds a wire's tube when either end has moved, and grows it with progress. */
  private updateWire(state: ModuleState, progress: number): void {
    const device = this.device;
    if (!device) return;
    const [start, c1, c2, end] = wirePoints(state.feature.slot, state.group.position, state.group.scale.x, device.dims, device.depth);
    const moved = end.distanceToSquared(state.builtEnd) > 1e-6 || start.distanceToSquared(state.builtStart) > 1e-6;
    if (moved) {
      state.curve.v0.copy(start);
      state.curve.v1.copy(c1);
      state.curve.v2.copy(c2);
      state.curve.v3.copy(end);
      // The curve caches its arc length, which TubeGeometry samples by.
      state.curve.updateArcLengths();
      state.wire.geometry.dispose();
      state.wire.geometry = new TubeGeometry(state.curve, 56, WIRE_RADIUS[state.feature.tier], 8, false);
      state.builtEnd.copy(end);
      state.builtStart.copy(start);
    }
    const count = state.wire.geometry.index?.count ?? 0;
    state.wire.geometry.setDrawRange(0, Math.floor((count * clamp01(progress)) / 6) * 6);
  }

  // --- Interaction ------------------------------------------------------

  private isDragging(id: string): boolean {
    return Boolean(this.pointer?.dragging && this.pointer.id === id);
  }

  private setRay(event: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
  }

  /** The module card or screen tile under the pointer. */
  private hit(event: PointerEvent): { kind: 'module' | 'tile'; id: string } | null {
    this.setRay(event);
    const targets: Object3D[] = [];
    for (const state of this.modules.values()) if (!state.removing) targets.push(state.card, state.backing);
    if (this.device) targets.push(this.device.screen);
    const hit = this.raycaster.intersectObjects(targets, false)[0];
    if (!hit) return null;
    const moduleId = hit.object.userData.moduleId as string | undefined;
    if (moduleId) return { kind: 'module', id: moduleId };
    if (hit.uv && this.device) {
      const { width, height } = SCREEN_SIZE[this.device.kind];
      const x = hit.uv.x * width;
      const y = (1 - hit.uv.y) * height;
      const tile = this.tiles.find((t) => x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h);
      if (tile) return { kind: 'tile', id: tile.id };
    }
    return null;
  }

  /** The slot whose on-screen position is nearest the pointer. */
  private nearestSlot(event: PointerEvent): number {
    const rect = this.renderer.domElement.getBoundingClientRect();
    let best = 0;
    let bestDistance = Infinity;
    for (let slot = 0; slot < SLOT_COUNT; slot++) {
      const projected = this.slotFor(slot).project(this.camera);
      const x = ((projected.x + 1) / 2) * rect.width + rect.left;
      const y = ((1 - projected.y) / 2) * rect.height + rect.top;
      const distance = Math.hypot(x - event.clientX, y - event.clientY);
      if (distance < bestDistance) {
        best = slot;
        bestDistance = distance;
      }
    }
    return best;
  }

  private readonly handlePointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const target = this.hit(event);
    const moduleId = target?.kind === 'module' ? target.id : null;
    const normal = this.camera.getWorldDirection(new Vector3()).negate();
    const origin = (moduleId && this.modules.get(moduleId)?.group.position) || new Vector3();
    this.pointer = {
      id: target?.id ?? null,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
      plane: new Plane().setFromNormalAndCoplanarPoint(normal, origin),
    };
    if (moduleId) {
      // A press on a module moves the module, not the camera.
      this.controls.enabled = false;
      try {
        this.renderer.domElement.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic events have no active pointer to capture.
      }
    }
  };

  private readonly handlePointerMove = (event: PointerEvent) => {
    const pointer = this.pointer;
    if (!pointer) {
      this.renderer.domElement.style.cursor = this.hit(event) ? 'pointer' : 'grab';
      return;
    }
    const state = pointer.id ? this.modules.get(pointer.id) : undefined;
    if (!state || this.controls.enabled) return;
    if (!pointer.dragging && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) < DRAG_THRESHOLD_PX) return;
    pointer.dragging = true;
    this.renderer.domElement.style.cursor = 'grabbing';

    this.setRay(event);
    const point = new Vector3();
    if (this.raycaster.ray.intersectPlane(pointer.plane, point)) state.base.copy(point);

    const slot = this.nearestSlot(event);
    this.dropSlot = slot;
    this.ghost.visible = slot !== state.feature.slot;
    this.ghost.position.copy(this.slotFor(slot));
    this.ghost.quaternion.copy(this.camera.quaternion);
  };

  private readonly handlePointerUp = (event: PointerEvent) => {
    const pointer = this.pointer;
    this.pointer = undefined;
    this.controls.enabled = true;
    this.ghost.visible = false;
    this.renderer.domElement.style.cursor = '';
    if (!pointer) return;
    const state = pointer.id ? this.modules.get(pointer.id) : undefined;

    if (state && pointer.dragging) {
      const slot = this.dropSlot;
      this.dropSlot = undefined;
      state.base.copy(this.slotFor(state.feature.slot));
      if (event.type !== 'pointercancel' && slot !== undefined && slot !== state.feature.slot) this.callbacks.onMove(state.feature.id, slot);
      this.callbacks.onSelect(state.feature.id);
      return;
    }
    if (event.type === 'pointercancel') return;
    if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) < DRAG_THRESHOLD_PX) this.callbacks.onSelect(pointer.id);
  };

  // --- Rendering --------------------------------------------------------

  private resize(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) return;
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  private start(): void {
    cancelAnimationFrame(this.frame);
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (time: number) => {
    const dt = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;
    this.elapsed += dt;
    this.update(dt);
    this.controls.update(dt);
    this.renderer.render(this.scene, this.camera);
    if (this.visible) this.frame = requestAnimationFrame(this.tick);
  };

  private update(dt: number): void {
    const follow = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 12);

    if (this.device) {
      this.deviceAge = Math.min(this.deviceAge + dt / 0.6, 1);
      this.device.group.scale.setScalar(Math.max(0.001, easeOutBack(this.deviceAge)));
    }

    for (const [id, state] of this.modules) {
      if (state.removing) {
        state.age = this.reducedMotion ? 0 : Math.max(0, state.age - dt * 2);
        if (state.age <= 0) {
          this.destroyModule(state);
          this.modules.delete(id);
          continue;
        }
      } else {
        state.age = Math.min(state.age + dt, GROW_SECONDS);
      }
      const progress = state.age / GROW_SECONDS;
      // The wire grows out of the device first; the card pops out when it arrives.
      const wireProgress = clamp01(progress / 0.6);
      const cardProgress = clamp01((progress - 0.45) / 0.55);

      const bob = this.reducedMotion || this.isDragging(id) ? 0 : Math.sin(this.elapsed * 1.3 + state.phase * 6) * 0.035;
      const target = state.base.clone();
      target.y += bob;
      state.group.position.lerp(target, follow);
      // Cards always face the viewer, so their text stays readable.
      state.group.quaternion.copy(this.camera.quaternion);
      const selectedScale = id === this.selectedId ? 1.06 : 1;
      const pop = state.removing ? cardProgress : easeOutBack(cardProgress);
      state.group.scale.setScalar(Math.max(0.001, TIER_SCALE[state.feature.tier] * selectedScale * pop));

      this.updateWire(state, wireProgress);

      state.pulse.visible = !this.reducedMotion && progress >= 1 && !state.removing;
      if (state.pulse.visible) {
        // Data flows from the module into the device.
        const t = (this.elapsed * 0.45 + state.phase) % 1;
        state.pulse.position.copy(state.curve.getPoint(1 - t));
      }
    }
  }
}
