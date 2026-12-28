/** Plain shapes built in code: anything turned on a lathe, and boxes. Sizes in centimetres. */
const LAYOUT = [
  { name: "position", components: 3 },
  { name: "normal", components: 3, normalized: true },
  { name: "texture0", components: 2 },
];

function show(object: SceneObject, builder: MeshBuilder, material: Material, color: vec4): RenderMeshVisual {
  const visual = object.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
  visual.mesh = builder.getMesh();
  const own = material.clone();
  own.mainPass.baseColor = color;
  visual.mainMaterial = own;
  builder.updateMesh();
  return visual;
}

function start(): MeshBuilder {
  const builder = new MeshBuilder(LAYOUT);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;
  return builder;
}

export function child(parent: SceneObject, name: string, at: vec3 = vec3.zero()): SceneObject {
  const object = global.scene.createSceneObject(name);
  object.setParent(parent);
  object.layer = parent.layer;
  object.getTransform().setLocalPosition(at);
  return object;
}

/** Turns a profile of [radius, height] pairs around the vertical axis. */
export function lathe(parent: SceneObject, name: string, profile: number[][], material: Material, color: vec4, at: vec3 = vec3.zero(), steps = 40): SceneObject {
  const object = child(parent, name, at);
  const builder = start();
  for (let i = 0; i + 1 < profile.length; i++) {
    const a = profile[i], b = profile[i + 1];
    const len = Math.max(0.0001, Math.hypot(b[0] - a[0], b[1] - a[1]));
    const nr = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    const base = builder.getVerticesCount();
    for (let s = 0; s <= steps; s++) {
      const c = Math.cos((s / steps) * 2 * Math.PI), d = Math.sin((s / steps) * 2 * Math.PI);
      builder.appendVerticesInterleaved([a[0] * c, a[1], a[0] * d, nr * c, ny, nr * d, 0, 0, b[0] * c, b[1], b[0] * d, nr * c, ny, nr * d, 1, 1]);
    }
    for (let s = 0; s < steps; s++) {
      const k = base + s * 2;
      builder.appendIndices([k, k + 2, k + 1, k + 1, k + 2, k + 3]);
    }
  }
  show(object, builder, material, color);
  return object;
}

/** A box standing on its own middle. */
export function box(parent: SceneObject, name: string, size: vec3, material: Material, color: vec4, at: vec3 = vec3.zero()): SceneObject {
  const object = child(parent, name, at);
  const builder = start();
  const h = size.uniformScale(0.5);
  const sides = [
    [new vec3(1, 0, 0), new vec3(0, 1, 0)], [new vec3(-1, 0, 0), new vec3(0, 1, 0)],
    [new vec3(0, 1, 0), new vec3(0, 0, 1)], [new vec3(0, -1, 0), new vec3(0, 0, 1)],
    [new vec3(0, 0, 1), new vec3(0, 1, 0)], [new vec3(0, 0, -1), new vec3(0, 1, 0)],
  ];
  for (const [n, up] of sides) {
    const across = up.cross(n);
    const base = builder.getVerticesCount();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = n.add(across.uniformScale(x)).add(up.uniformScale(y));
      builder.appendVerticesInterleaved([p.x * h.x, p.y * h.y, p.z * h.z, n.x, n.y, n.z, (x + 1) / 2, (y + 1) / 2]);
    }
    builder.appendIndices([base, base + 1, base + 2, base, base + 2, base + 3]);
  }
  show(object, builder, material, color);
  return object;
}

/** A round handle: a ring standing upright, facing the wearer. */
export function ring(parent: SceneObject, name: string, radius: number, thick: number, material: Material, color: vec4, at: vec3 = vec3.zero()): SceneObject {
  const object = child(parent, name, at);
  const builder = start(), around = 24, tube = 10;
  for (let i = 0; i <= around; i++) {
    const a = (i / around) * 2 * Math.PI;
    for (let k = 0; k <= tube; k++) {
      const b = (k / tube) * 2 * Math.PI;
      const n = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
      builder.appendVerticesInterleaved([Math.cos(a) * radius + n[0] * thick, Math.sin(a) * radius + n[1] * thick, n[2] * thick, n[0], n[1], n[2], 0, 0]);
    }
  }
  for (let i = 0; i < around; i++)
    for (let k = 0; k < tube; k++) {
      const p = i * (tube + 1) + k, q = p + tube + 1;
      builder.appendIndices([p, q, p + 1, p + 1, q, q + 1]);
    }
  show(object, builder, material, color);
  return object;
}

/** A flat picture facing the wearer. */
export function picture(parent: SceneObject, name: string, width: number, height: number, texture: Texture, at: vec3 = vec3.zero()): SceneObject {
  const object = child(parent, name, at);
  const builder = start(), x = width / 2, y = height / 2;
  builder.appendVerticesInterleaved([-x, -y, 0, 0, 0, 1, 0, 0, x, -y, 0, 0, 0, 1, 1, 0, x, y, 0, 0, 0, 1, 1, 1, -x, y, 0, 0, 0, 1, 0, 1]);
  builder.appendIndices([0, 1, 2, 0, 2, 3]);
  const visual = show(object, builder, requireAsset("../Materials/Picture.mat") as Material, new vec4(1, 1, 1, 1));
  visual.mainMaterial.mainPass.baseTex = texture;
  return object;
}

/** A person at real size. The place is the lowest point of their picture, and they are turned to the wearer. */
export function person(parent: SceneObject, name: string, look: Texture, height: number, at: vec3): SceneObject {
  const object = child(parent, name, at);
  object.getTransform().setLocalRotation(quat.angleAxis(Math.atan2(-at.x, -at.z), vec3.up()));
  picture(object, "Look", (height * look.getWidth()) / look.getHeight(), height, look, new vec3(0, height / 2, 0));
  return object;
}

export function paint(object: SceneObject, color: vec4): void {
  (object.getComponent("Component.RenderMeshVisual") as RenderMeshVisual).mainMaterial.mainPass.baseColor = color;
}

export function boxCollider(object: SceneObject, size: vec3, center: vec3 = vec3.zero()): void {
  const collider = object.createComponent("Physics.ColliderComponent") as ColliderComponent;
  const shape = Shape.createBoxShape();
  shape.size = size;
  collider.shape = shape;
  if (center.length > 0) throw new Error("Centre the object instead of its collider");
}
