/**
 * Sofa - the sofa by the office windows, drawn in code (there is no sprite
 * for it), where the boss sits while nobody has work (src/officeReducer.ts
 * steerBoss).
 *
 * An isometric model in px, like the sprites, painted the way the room's art
 * is: soft shading on every face, a thin dark outline, separate seat and back
 * cushions, wooden feet and a soft shadow. It is anchored at the seat point
 * (rooms.ts SOFA): where the boss's hips go, so he lands on the cushion at any
 * size of the room. He is drawn over it (Character.tsx SeatedPose): his
 * thighs run forward over the cushion to its front edge (SEAT_REACH), his
 * shins hang down in front of it.
 */
import React from 'react'

// Sizes in px. u runs along the wall (up and to the right on screen), v out
// from it into the room (down and to the right), z up.
const L = 84            // length along the wall
const LEG = 4           // wooden feet
const BASE = 11         // top of the frame under the seat cushions
const SEAT = 18         // top of the seat cushions
const BACK = 41         // top of the backrest frame
const BACK_T = 9        // backrest frame thickness
const BACK_CUSHION = 6  // back cushions' thickness, leaning on the frame
const ARM = 10          // arm width
const ARM_H = 27        // top of the arms
// The hips sit just in front of the back cushions; the knees reach the front
// edge (Character.tsx KNEES_AT: 16 px across = SEAT_REACH x 0.894)
const SEAT_REACH = 18
const HIPS_V = BACK_T + BACK_CUSHION + 1
const D = HIPS_V + SEAT_REACH   // depth

// Where he sits: mid-length, on the cushions' top
const SIT = { u: L / 2, v: HIPS_V, z: SEAT }

// 2:1 isometric, the room's own projection
const IU = { x: 0.894, y: -0.447 }
const IV = { x: 0.894, y: 0.447 }

/** Screen offset (px) of a point of the model from the seat point */
function at(u: number, v: number, z: number): [number, number] {
  const du = u - SIT.u, dv = v - SIT.v, dz = z - SIT.z
  return [du * IU.x + dv * IV.x, du * IU.y + dv * IV.y - dz]
}

// The drawing's box around the seat point, with room for the outline and the shadow
const PAD = 8
const corners = [0, L].flatMap(u => [0, D].flatMap(v => [0, BACK].map(z => at(u, v, z))))
const MIN_X = Math.min(...corners.map(c => c[0])) - PAD
const MIN_Y = Math.min(...corners.map(c => c[1])) - PAD
const W = Math.max(...corners.map(c => c[0])) + PAD - MIN_X
const H = Math.max(...corners.map(c => c[1])) + PAD - MIN_Y

type P3 = [number, number, number]

/** The drawing's coordinates of a point of the model */
function xy(p: P3): [number, number] {
  const [x, y] = at(...p)
  return [x - MIN_X, y - MIN_Y]
}

function pts(...ps: P3[]): string {
  return ps.map(p => xy(p).map(n => n.toFixed(1)).join(',')).join(' ')
}

// Dusty slate-blue upholstery, a mustard cushion, walnut feet; outlined in the
// same dark ink as the desks
const INK = '#2b303b'
const FABRIC = {
  topLight: '#9fb2c9', topDark: '#879bb5',
  frontLight: '#7489a6', frontDark: '#5d7090',
  side: '#4e5f7b', sideDark: '#43526b',
}

/** The gradients the faces are filled with (ids are fixed: one sofa per page) */
function Defs() {
  return (
    <defs>
      <linearGradient id="sofa-top" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={FABRIC.topLight} />
        <stop offset="1" stopColor={FABRIC.topDark} />
      </linearGradient>
      <linearGradient id="sofa-front" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={FABRIC.frontLight} />
        <stop offset="1" stopColor={FABRIC.frontDark} />
      </linearGradient>
      <linearGradient id="sofa-side" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={FABRIC.side} />
        <stop offset="1" stopColor={FABRIC.sideDark} />
      </linearGradient>
      <linearGradient id="sofa-pillow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f2c25a" />
        <stop offset="1" stopColor="#d4952f" />
      </linearGradient>
      <filter id="sofa-blur" x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation="2.5" />
      </filter>
    </defs>
  )
}

const OUTLINE = { stroke: INK, strokeWidth: 1, strokeLinejoin: 'round' as const, strokeOpacity: 0.85 }

/** A pale line along an edge that faces the light (the art's highlights) */
function Shine({ a, b, opacity = 0.35 }: { a: P3; b: P3; opacity?: number }) {
  const [x1, y1] = xy(a), [x2, y2] = xy(b)
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={1} strokeOpacity={opacity} strokeLinecap="round" />
}

/** The faces we see of a box: its left end (u0), its front (v1) and its top, with a highlight along the top's front edge */
function Box({ u0, u1, v0, v1, z0, z1, shine = true }: { u0: number; u1: number; v0: number; v1: number; z0: number; z1: number; shine?: boolean }) {
  return (
    <g {...OUTLINE}>
      <polygon points={pts([u0, v0, z0], [u0, v1, z0], [u0, v1, z1], [u0, v0, z1])} fill="url(#sofa-side)" />
      <polygon points={pts([u0, v1, z0], [u1, v1, z0], [u1, v1, z1], [u0, v1, z1])} fill="url(#sofa-front)" />
      <polygon points={pts([u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1])} fill="url(#sofa-top)" />
      {shine && <Shine a={[u0 + 1, v1, z1]} b={[u1 - 1, v1, z1]} />}
    </g>
  )
}

/** A cushion: a box whose top and front bulge a little (a curve drawn through each face's middle) */
function Cushion({ u0, u1, v0, v1, z0, z1 }: { u0: number; u1: number; v0: number; v1: number; z0: number; z1: number }) {
  const um = (u0 + u1) / 2
  // The top's front edge and the front's bottom edge bow outwards
  const [fx0, fy0] = xy([u0, v1, z1]), [fx1, fy1] = xy([u1, v1, z1])
  const [cx, cy] = xy([um, v1 + 1.5, z1 + 1.5])
  const [bx0, by0] = xy([u0, v1, z0]), [bx1, by1] = xy([u1, v1, z0])
  const [bcx, bcy] = xy([um, v1 + 1.5, z0])
  const [lx0, ly0] = xy([u0, v0, z1]), [lx1, ly1] = xy([u1, v0, z1])
  const [lcx, lcy] = xy([um, v0, z1 + 1.5])
  const [sx0, sy0] = xy([u0, v0, z0])
  return (
    <g {...OUTLINE}>
      <path d={`M${sx0},${sy0} L${bx0},${by0} L${fx0},${fy0} L${lx0},${ly0} Z`} fill="url(#sofa-side)" />
      <path d={`M${bx0},${by0} Q${bcx},${bcy} ${bx1},${by1} L${fx1},${fy1} Q${cx},${cy} ${fx0},${fy0} Z`} fill="url(#sofa-front)" />
      <path d={`M${fx0},${fy0} Q${cx},${cy} ${fx1},${fy1} L${lx1},${ly1} Q${lcx},${lcy} ${lx0},${ly0} Z`} fill="url(#sofa-top)" />
      <path d={`M${fx0 + 1},${fy0 - 0.5} Q${cx},${cy - 0.5} ${fx1 - 1},${fy1 - 0.5}`} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1} />
    </g>
  )
}

/** A tapered walnut foot under the corner at (u, v) */
function Foot({ u, v }: { u: number; v: number }) {
  return <polygon points={pts([u, v, LEG], [u + 3, v, LEG], [u + 2.4, v, 0], [u + 0.6, v, 0])} fill="#6b4a32" stroke={INK} strokeWidth={0.8} strokeOpacity={0.85} />
}

function Drawing() {
  const half = L / 2
  const [shx, shy] = xy([L / 2, D / 2, 0])
  return (
    <>
      <Defs />
      {/* A soft shadow on the floor, under and a little in front */}
      <ellipse cx={shx + 3} cy={shy + 3} rx={W * 0.42} ry={W * 0.13} transform={`rotate(-26.6 ${shx + 3} ${shy + 3})`} fill="#000" opacity={0.22} filter="url(#sofa-blur)" />
      <Foot u={1} v={D - 2} />
      <Foot u={L - 4} v={D - 2} />
      <Foot u={1} v={2} />
      {/* The backrest frame, the far arm, then the frame under the seat */}
      <Box u0={0} u1={L} v0={0} v1={BACK_T} z0={LEG} z1={BACK} />
      <Box u0={L - ARM} u1={L} v0={0} v1={D} z0={LEG} z1={ARM_H} />
      <Box u0={ARM} u1={L - ARM} v0={BACK_T} v1={D} z0={LEG} z1={BASE} shine={false} />
      {/* Two seat cushions (the far one first), then the back cushions leaning on the frame */}
      <Cushion u0={half + 0.5} u1={L - ARM} v0={BACK_T} v1={D} z0={BASE} z1={SEAT} />
      <Cushion u0={ARM} u1={half - 0.5} v0={BACK_T} v1={D} z0={BASE} z1={SEAT} />
      <Cushion u0={half + 0.5} u1={L - ARM} v0={BACK_T} v1={BACK_T + BACK_CUSHION} z0={SEAT} z1={BACK - 3} />
      <Cushion u0={ARM} u1={half - 0.5} v0={BACK_T} v1={BACK_T + BACK_CUSHION} z0={SEAT} z1={BACK - 3} />
      {/* A mustard throw cushion in the far corner */}
      <polygon
        points={pts([L - ARM - 15, HIPS_V, SEAT], [L - ARM - 1, HIPS_V, SEAT], [L - ARM - 1, HIPS_V - 2, SEAT + 13], [L - ARM - 15, HIPS_V - 2, SEAT + 13])}
        fill="url(#sofa-pillow)" {...OUTLINE}
      />
      {/* The near arm, last: it is in front of everything else */}
      <Box u0={0} u1={ARM} v0={0} v1={D} z0={LEG} z1={ARM_H} />
    </>
  )
}

interface SofaProps {
  /** The seat point, % of the stage (rooms.ts SOFA) */
  x: number
  y: number
  /** The sitter's z: the sofa is drawn just under it */
  zIndex: number
}

/** The sofa, just under whoever sits on it. */
const Sofa: React.FC<SofaProps> = ({ x, y, zIndex }) => (
  <div
    className="furniture-item sofa"
    aria-hidden="true"
    style={{
      position: 'absolute',
      left: `${x}%`,
      top: `${y}%`,
      width: W,
      height: H,
      // Why px: the seat point is at (-MIN_X, -MIN_Y) in the drawing, and it goes on x/y
      transform: `translate(${MIN_X.toFixed(1)}px, ${MIN_Y.toFixed(1)}px)`,
      zIndex: zIndex - 1,
      pointerEvents: 'none',
    }}
  >
    <svg width={W} height={H} viewBox={`0 0 ${W.toFixed(1)} ${H.toFixed(1)}`} style={{ display: 'block', overflow: 'visible' }}>
      <Drawing />
    </svg>
  </div>
)

export default React.memo(Sofa)
