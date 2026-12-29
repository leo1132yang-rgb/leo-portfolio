import * as THREE from "three";

export type XYZ = [number, number, number];

// Bake each material's sculpted parts into one indexed mesh. Vertex colours
// keep the palette independent of draw-call count and require no texture atlas.
export class ModelGeometry {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private indices: number[] = [];
  transform = new THREE.Matrix4();

  add(geometry: THREE.BufferGeometry, color: THREE.ColorRepresentation, at: XYZ = [0,0,0],
      scale: XYZ = [1,1,1], rotation: XYZ = [0,0,0]) {
    const transform = new THREE.Matrix4().compose(
      new THREE.Vector3(...at),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
      new THREE.Vector3(...scale)
    ).premultiply(this.transform);
    const normalMatrix = new THREE.Matrix3().getNormalMatrix(transform);
    const { position, normal, color: tint } = geometry.attributes;
    const base = new THREE.Color(color), v = new THREE.Vector3();
    const offset = this.positions.length / 3;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position,i).applyMatrix4(transform);
      this.positions.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,i).applyMatrix3(normalMatrix).normalize();
      this.normals.push(v.x,v.y,v.z);
      if (tint) this.colors.push(base.r*tint.getX(i),base.g*tint.getY(i),base.b*tint.getZ(i));
      else this.colors.push(base.r,base.g,base.b);
    }
    const index = geometry.index;
    const flipped = transform.determinant() < 0;
    const vertex = (i: number) => offset + (index ? index.getX(i) : i);
    for (let i = 0; i < (index?.count ?? position.count); i += 3) {
      this.indices.push(vertex(i), vertex(flipped ? i+2 : i+1), vertex(flipped ? i+1 : i+2));
    }
  }

  build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions,3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(this.normals,3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors,3));
    geometry.setIndex(this.indices);
    return geometry;
  }
}

// A surface on a regular grid. The callback returns a point and its local tint.
export function surface(columns: number, rows: number, sample: (u: number, v: number) => [XYZ, THREE.Color]) {
  const geometry = new THREE.BufferGeometry();
  const vertices: number[] = [], colors: number[] = [], indices: number[] = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const [point, tint] = sample(i/columns, j/rows);
      vertices.push(...point);
      colors.push(tint.r,tint.g,tint.b);
      if (i && j) {
        const n = vertices.length / 3 - 1;
        indices.push(n-columns-2,n-columns-1,n, n-columns-2,n,n-1);
      }
    }
  }
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
