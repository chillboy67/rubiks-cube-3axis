// Whole-cube rotations, for running the two-phase search under three choices of phase-2 axis (U/D, R/L, F/B).
//
// A facelet is identified by (cubie position, face). coords() gives the cubie position of a facelet (face, row, col)
// in 3D, with x right (R), y up (U), z out of F; faces are read as the kit's cube.mjs header draws them, so the
// coordinates below follow that net exactly. A rotation is an orientation-preserving map M on 3D coordinates: a
// facelet at cubie position p on face f moves to cubie position M(p) on the face whose normal is M(normal(f)), and
// its letter is relabelled by sigma, the face permutation the rotation induces, so the rotated string stays
// centre-canonical (its U centre is still 'U', and so on) and Cube.fromFacelets accepts it.
//
// A move on face f' of the rotated cube is the same physical turn as a move on face faceMap[f'] of the original
// cube, turned the same way (a rotation preserves clockwise-ness), so unrotateMoves maps solution moves back.
//
// AXES holds the three rotations this entry tries: the identity (U/D axis), one that puts R/L where U/D was, and
// one that puts F/B where U/D was. The two-phase search is not symmetric under these: which edges are the UD-slice
// edges and which moves are phase-2 moves changes, so the three runs find different-length solutions and the
// shortest wins.

const FACES = 'URFDLB';

/** Cubie position of facelet (face, row, col), rows and columns 0-based as the net reads them. */
function coords(face, r, c) {
  switch (face) {
    case 0: return [c - 1, 1, r - 1]; // U
    case 1: return [1, 1 - r, 1 - c]; // R
    case 2: return [c - 1, 1 - r, 1]; // F
    case 3: return [c - 1, -1, 1 - r]; // D
    case 4: return [-1, 1 - r, c - 1]; // L
    case 5: return [1 - c, 1 - r, -1]; // B
  }
}

const NORMALS = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];

// Lookup: face -> "x,y,z" cubie position -> facelet index in the 54-letter string.
const POS2IDX = [];
for (let f = 0; f < 6; f++) {
  POS2IDX.push({});
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    POS2IDX[f][coords(f, r, c).join(',')] = f * 9 + r * 3 + c;
  }
}

/** A rotation from a coordinate map M: {perm, faceMap, sigma}. perm[newIdx] = oldIdx; sigma[oldFace] = newFace. */
export function makeRotation(M) {
  // Inverse of M, from its images of the basis vectors: inv(v)[i] = sum_j b[i][j] * v[j].
  const b = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v) => M(v));
  const inv = (v) => [
    b[0][0] * v[0] + b[0][1] * v[1] + b[0][2] * v[2],
    b[1][0] * v[0] + b[1][1] * v[1] + b[1][2] * v[2],
    b[2][0] * v[0] + b[2][1] * v[1] + b[2][2] * v[2],
  ];
  const perm = new Array(54);
  for (let f = 0; f < 6; f++) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const oldIdx = f * 9 + r * 3 + c;
        const newPos = M(coords(f, r, c));
        const newNormal = M(NORMALS[f]);
        const newFace = NORMALS.findIndex((n) => n[0] === newNormal[0] && n[1] === newNormal[1] && n[2] === newNormal[2]);
        perm[POS2IDX[newFace][newPos.join(',')]] = oldIdx;
      }
    }
  }
  // faceMap[newFace] = the old face that moved there; sigma is its inverse.
  const faceMap = [];
  for (let f2 = 0; f2 < 6; f2++) {
    const nOld = inv(NORMALS[f2]);
    faceMap.push(NORMALS.findIndex((n) => n[0] === nOld[0] && n[1] === nOld[1] && n[2] === nOld[2]));
  }
  const sigma = new Array(6);
  for (let f2 = 0; f2 < 6; f2++) sigma[faceMap[f2]] = f2;
  return { perm, faceMap, sigma };
}

/** The facelet string of the cube rotated by `rot`. */
export function rotateString(s, rot) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[i] = FACES[rot.sigma[FACES.indexOf(s[rot.perm[i]])]];
  return out.join('');
}

/** Moves of the rotated cube, mapped back to moves of the original cube. */
export function unrotateMoves(moves, rot) {
  return moves.map((m) => rot.faceMap[(m / 3) | 0] * 3 + (m % 3));
}

/** The three phase-2 axes: U/D (identity), R/L, F/B. */
export const AXES = [
  makeRotation(([x, y, z]) => [x, y, z]),
  makeRotation(([x, y, z]) => [-y, x, z]),
  makeRotation(([x, y, z]) => [x, z, -y]),
];
