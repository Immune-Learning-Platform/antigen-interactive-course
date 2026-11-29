import * as THREE from 'three';

const C={membrane:0x7fb8a6,tail:0xc5b573,c5:0xe5a35b,c6:0x90b77c,c7:0xd8bb64,c8:0xe28a71,c9:0x6fa8de,igg:0x65ac95,fab:0xc9a227,c1q:0x9b8bcb,c3b:0xd9b65b,receptor:0x71bcdb,cell:0x84aaca,nucleus:0x9b83ba};
const v=a=>new THREE.Vector3(...a);
function mat(color,opacity=1){return new THREE.MeshStandardMaterial({color,roughness:.42,metalness:.12,transparent:opacity<1,opacity,depthWrite:opacity===1})}
function ball(p,r,color,scale=[1,1,1],opacity=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),mat(color,opacity));m.position.copy(v(p));m.scale.set(...scale);return m}
function rod(a,b,r,color){const va=v(a),vb=v(b),d=vb.clone().sub(va);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),12),mat(color));m.position.copy(va.add(vb).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
function tube(points,r,color){const curve=new THREE.CatmullRomCurve3(points.map(v));return new THREE.Mesh(new THREE.TubeGeometry(curve,24,r,10,false),mat(color))}
function group(...objects){const g=new THREE.Group();g.add(...objects);return g}
function part(id,label,detail,color,objects,anchor){return{id,label,detail,color,objects,anchor:v(anchor)}}
function common(root,parts,steps,apply){return{root,parts,steps,apply,radius:2.9,center:new THREE.Vector3(0,.4,0)}}

export const definitions={
 mac:{title:'MAC穿膜组装',subtitle:'C5b–9 · 从终末组装到膜孔',basis:'课件第14、17–19页；C6–C9装配细节为补充机制。',defaultStep:3,defaultPart:'c9',steps:['C5b–6复合物','C7参与膜结合','C8参与膜插入','C9聚合形成膜孔'],summary:'逐步加入终末补体组分，观察膜攻击复合物如何形成跨膜孔道。',fallback:'C5b结合C6 → C7参与膜结合 → C8参与膜插入 → 多个C9聚合，形成C5b–9膜攻击复合物。',note:'几何为机制教学示意，不代表原子结构、真实大小或C9精确数量。MAC对不同靶细胞的作用存在差异。'},
 recognition:{title:'C1q识别免疫复合物',subtitle:'经典途径 · 识别与协同',basis:'课件第13–14页；C1q与IgG Fc结合的空间分工为补充说明。',defaultStep:2,defaultPart:'c1q',steps:['抗体结合靶表面抗原','C1q接近Fc簇','识别复合物，启动后续级联'],summary:'区分抗体Fab与Fc的空间分工，观察C1q如何识别聚集的抗体Fc。',fallback:'抗体Fab结合靶表面抗原 → Fc在局部聚集 → C1q识别Fc → C1复合物活化并启动下游级联。',note:'模型示意抗原结合IgG的Fc聚集，不表示固定抗体数量或活化阈值；C1r、C1s未展开建模。'},
 opsonization:{title:'C3b调理吞噬',subtitle:'补体受体 · 从标记到摄取',basis:'课件第18–20页；吞噬过程的空间运动为教学推演。',defaultStep:1,defaultPart:'c3b',steps:['C3b沉积，标记靶表面','补体受体识别调理靶标','吞噬摄取，形成吞噬体'],summary:'追踪靶表面C3b与吞噬细胞补体受体的关系，区分“调理吞噬”和“直接破膜”。',fallback:'C3b沉积到靶表面 → 吞噬细胞补体受体识别 → 膜包裹并摄取 → 靶标进入吞噬体。',note:'模型以C3b相关识别作概括示意；C3b、iC3b及其受体存在配对差异。尺寸、细胞形态与时间均经简化。'}
};

function membrane(withHole=true){
 const g=new THREE.Group(),coords=[];
 for(let x=-8;x<=8;x++)for(let z=-7;z<=7;z++){const px=x*.32,pz=z*.32;if(px*px+pz*pz>7.0||(withHole&&px*px+pz*pz<.92))continue;for(const side of [-1,1])coords.push([px,side*.35,pz])}
 const heads=new THREE.InstancedMesh(new THREE.SphereGeometry(.125,12,8),mat(C.membrane),coords.length);
 const tails=new THREE.InstancedMesh(new THREE.CylinderGeometry(.027,.027,.25,6),mat(C.tail),coords.length*2);
 const tmp=new THREE.Object3D();coords.forEach(([x,y,z],i)=>{tmp.position.set(x,y,z);tmp.updateMatrix();heads.setMatrixAt(i,tmp.matrix);for(let j=0;j<2;j++){tmp.position.set(x+(j?1:-1)*.045,y-Math.sign(y)*.19,z);tmp.updateMatrix();tails.setMatrixAt(i*2+j,tmp.matrix)}});g.add(heads,tails);return g
}

function macModel(){
 const root=new THREE.Group(),bilayer=membrane(),closedPatch=membrane(false);closedPatch.scale.set(.36,1,.36);
 const c5=group(ball([-1.03,.98,.15],.34,C.c5,[.8,1.3,1]),ball([-1.15,.65,.08],.25,C.c5));
 const c6=group(ball([-.76,.82,-.64],.30,C.c6,[.7,1.7,.8]),rod([-.78,.5,-.62],[-.62,1.4,-.66],.10,C.c6));
 const c7=group(ball([-.09,.8,-.92],.27,C.c7,[.85,1.4,.8]),rod([-.08,-.37,-.91],[.02,1.1,-.98],.11,C.c7));
 const c8=group(ball([.58,.95,-.76],.34,C.c8,[.85,1.3,.8]),rod([.55,-.48,-.75],[.63,1.15,-.81],.14,C.c8));
 const c9=new THREE.Group(),pieces=[];
 // Repeated C9 units depict polymerization; their count is deliberately illustrative.
 for(let i=0;i<12;i++){const a=(-.50+i*.29),x=Math.cos(a)*.99,z=Math.sin(a)*.99;const unit=group(rod([x,-.58,z],[x,.95,z],.105,C.c9),ball([x,1.05,z],.16,C.c9,[1,1.3,1]));pieces.push(unit);c9.add(unit)}
 const lip=new THREE.Mesh(new THREE.TorusGeometry(.98,.045,10,64),mat(0xafd5f5));lip.rotation.x=Math.PI/2;lip.position.y=1.02;c9.add(lip);
 root.add(bilayer,closedPatch,c5,c6,c7,c8,c9);
 const parts=[part('membrane','靶细胞膜','磷脂双分子层构成屏障。MAC在易感靶膜中形成孔道，破坏膜完整性。',C.membrane,[bilayer,closedPatch],[2,.35,.8]),part('c5','C5b','C5裂解产生C5b，启动终末补体复合物的组装；C5a承担不同的炎症效应。',C.c5,[c5],[-1.05,1.4,.15]),part('c6','C6','C6与C5b结合，参与形成终末组装的早期复合物。',C.c6,[c6],[-.8,1.45,-.65]),part('c7','C7','C7参与复合物与靶膜的结合，使后续组分能在膜上继续装配。',C.c7,[c7],[0,1.3,-.95]),part('c8','C8','C8参与膜插入，为进一步募集C9并形成膜孔创造条件。',C.c8,[c8],[.6,1.5,-.8]),part('c9','C9聚合与膜孔','多个C9参与聚合，形成终末跨膜孔。这里的蓝色单元数量仅用于表现聚合。',C.c9,[c9],[.75,1.35,.8])];
 const baseAnchors=parts.map(p=>p.anchor.clone());
 const apply=(step,exploded)=>{c7.visible=step>=1;c8.visible=step>=2;c9.visible=step>=3;closedPatch.visible=step<3;const lift=exploded?.8:0;c5.position.y=lift*.4;c6.position.y=lift*.8;c7.position.y=lift*1.2;c8.position.y=lift*1.6;c9.position.y=lift*2;parts.forEach((p,i)=>p.anchor.copy(baseAnchors[i]).add(p.objects[0].position));};
 return common(root,parts,definitions.mac.steps,apply)
}

function recognitionModel(){
 const root=new THREE.Group(),surface=membrane(false);surface.scale.set(1.1,1,1.1);surface.position.y=-.72;
 const antigen=new THREE.Group(),fab=new THREE.Group(),fc=new THREE.Group(),c1q=new THREE.Group();
 for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.cos(a)*1.35,z=Math.sin(a)*1.35;antigen.add(ball([x,-.15,z],.18,C.fab,[1,.8,1]));
  // IgG: paired Fab arms point down toward antigen; the Fc stem points toward C1q.
  const point=[x,.46,z];fab.add(rod(point,[x+.28,-.08,z],.075,C.igg),rod(point,[x-.28,-.08,z],.075,C.igg),ball([x+.28,-.08,z],.10,C.fab),ball([x-.28,-.08,z],.10,C.fab));fc.add(rod(point,[x,1.15,z],.105,C.igg),ball([x,1.15,z],.13,C.igg));
  c1q.add(tube([[0,2.85,0],[Math.cos(a)*.45,2.5,Math.sin(a)*.45],[x*.86,1.85,z*.86],[x,1.35,z]],.062,C.c1q),ball([x,1.32,z],.19,C.c1q,[1,.85,1]));
 }
 c1q.add(ball([0,2.78,0],.21,C.c1q),rod([0,2.72,0],[0,3.23,0],.10,C.c1q));root.add(surface,antigen,fab,fc,c1q);
 const parts=[part('antigen','靶表面抗原','抗原位于靶表面，抗体通过Fab识别相应表位；金色小球仅作表位示意。',C.fab,[antigen],[1.4,.05,0]),part('fab','抗体Fab','Fab负责特异性识别抗原。图中Y形臂指向靶表面，不能把Fab当作C1q的主要Fc结合部位。',C.igg,[fab],[1.3,.4,.8]),part('fc','抗体Fc','抗原结合后的IgG可形成Fc簇，为C1q提供相邻的识别位点，连接抗体与补体效应。',C.igg,[fc],[1.4,1.2,0]),part('c1q','C1q识别头与柄','C1q的花束状结构有多个球状识别头，可与适当排列的Fc相互作用；后续C1r/C1s活化未在本图展开。',C.c1q,[c1q],[0,2.9,0]),part('surface','病原体表面','作为抗原展示的表面支架。此模型聚焦经典途径的识别阶段，而非整个病原体的真实结构。',C.membrane,[surface],[-1.7,-.5,.6])];
 const model=common(root,parts,definitions.recognition.steps,(step,exploded)=>{c1q.visible=step>=1;c1q.position.y=(step===1?.95:0)+(exploded?.65:0);fc.position.y=exploded?.25:0;fab.position.y=0;parts[3].anchor.y=2.9+c1q.position.y;parts[2].anchor.y=1.2+fc.position.y});model.center.set(0,.85,0);model.radius=3.6;return model
}

function opsonizationModel(){
 const root=new THREE.Group(),target=new THREE.Group(),body=ball([0,0,0],.67,0x64a68a,[1.15,.75,.75]);target.add(body);
 const genome=tube([[-.38,.0,.45],[-.18,.17,.45],[.04,-.1,.47],[.24,.12,.45],[.42,-.04,.38]],.035,0xe9d8a0);target.add(genome);
 const tags=new THREE.Group();
 for(let i=0;i<10;i++){const a=(i/10)*Math.PI*2;const p=[Math.cos(a)*.68,Math.sin(a)*.46,.30];tags.add(ball(p,.115,C.c3b,[1,.85,1]));}
 target.add(tags);target.position.set(-1.55,0,0);
 const phagocyte=new THREE.Group(),cell=ball([0,0,0],1.48,C.cell,[1,1.05,.9],.30),nucleus=group(ball([.48,.25,-.25],.41,C.nucleus),ball([.32,-.35,-.2],.38,C.nucleus));
 const outline=new THREE.Mesh(new THREE.SphereGeometry(1.49,24,16),new THREE.MeshBasicMaterial({color:0x87bad2,wireframe:true,transparent:true,opacity:.07,depthWrite:false}));outline.scale.set(1,1.05,.9);phagocyte.add(cell,nucleus,outline);phagocyte.position.set(1.45,0,0);
 const receptors=new THREE.Group();for(let i=0;i<3;i++){const y=(i-1)*.37;receptors.add(rod([-1.36,y,.32],[-1.72,y,.32],.055,C.receptor),rod([-1.7,y,.32],[-1.84,y+.11,.32],.045,C.receptor),rod([-1.7,y,.32],[-1.84,y-.11,.32],.045,C.receptor));}phagocyte.add(receptors);
 const cup=new THREE.Group();for(const s of [-1,1])cup.add(tube([[-1.15,s*.73,0],[-1.75,s*.98,.1],[-2.35,s*.68,.2],[-2.48,s*.25,.2]],.13,C.cell));phagocyte.add(cup);
 const phagosome=ball([0,0,0],.88,0x99cfbd,[1,.85,.85],.22);root.add(phagocyte,target,phagosome);
 const parts=[part('target','被调理的靶标','本模型以小型细菌示意靶标。C3b标记有助于吞噬识别，区别于MAC直接在膜上形成孔道。',0x64a68a,[body,genome],[-1.55,.2,.5]),part('c3b','靶表面C3b','补体活化后，C3b可沉积在靶表面，为补体受体介导的识别与调理提供标记。',C.c3b,[tags],[-1.55,.6,.35]),part('receptor','吞噬细胞补体受体','受体识别补体调理的靶标并促进黏附与吞噬。此处概括表示C3b/iC3b相关受体轴，不把所有受体画成相同配对。',C.receptor,[receptors],[-.1,.6,.35]),part('phagocyte','吞噬细胞','膜包裹靶标并形成吞噬体。胞内消化等后续过程未在本图展开，细胞轮廓和细胞核均作简化。',C.cell,[cell,nucleus,outline,cup],[2.0,1.15,.2]),part('phagosome','吞噬体','被摄取的靶标进入膜包围的胞内区室；这里用半透明包膜表示，与胞外调理阶段区分。',0x99cfbd,[phagosome],[.8,.7,.3])];
 const apply=(step,exploded)=>{target.position.x=step===0?-2.05:step===1?-1.15:.75;phagocyte.position.x=step===0?1.75:1.45;cup.visible=step===1;receptors.visible=step<2;phagosome.visible=step===2;phagosome.position.x=.75;tags.visible=true;phagocyte.position.y=exploded?.75:0;phagosome.position.y=exploded?-.55:0;target.position.y=exploded?-.55:0;parts[0].anchor.set(target.position.x,.2,.5);parts[1].anchor.set(target.position.x,.6,.35);};
 const model=common(root,parts,definitions.opsonization.steps,apply);model.center.set(0,0,0);model.radius=3.65;return model
}

export function createModel(key){return({mac:macModel,recognition:recognitionModel,opsonization:opsonizationModel}[key]||macModel)()}
export function disposeModel(model){const geometries=new Set(),materials=new Set();model.root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m))});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())}
