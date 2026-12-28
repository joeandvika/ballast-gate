import {Mesh,ShaderMaterial,StandardMaterial,Color,SEMANTIC_POSITION,SEMANTIC_NORMAL,SEMANTIC_TEXCOORD0,BLEND_NORMAL,CULLFACE_NONE} from 'playcanvas'

// A machined edge is a series of rings. Outer dimensions always match the collider.
export function casting(device,width,height,depth,round){
  const pos=[],normal=[],ix=[],n=8,count=(n+1)*4
  const radius=Math.min(round,width*.49,height*.49)
  const bevel=Math.min(2.6,radius*.5,depth*.35)
  const layers=[[0,-depth/2,0],[0,depth/2-bevel,0],
    [bevel*.24,depth/2-bevel*.32,.69],[bevel*.64,depth/2-bevel*.07,.96],[bevel,depth/2,1]]
  for(const [layer,[inset,z,nz]] of layers.entries()){
    for(let q=0;q<4;q++){
      const cx=(q===0||q===3?1:-1)*(width*.5-radius)
      const cy=(q<2?1:-1)*(height*.5-radius)
      for(let j=0;j<=n;j++){
        const a=(q+j/n)*Math.PI*.5,dx=Math.cos(a),dy=Math.sin(a)
        pos.push(cx+dx*(radius-inset),cy+dy*(radius-inset),z)
        const u=Math.sqrt(1-nz*nz)
        normal.push(dx*u,dy*u,nz)
      }
    }
    if(!layer)continue
    for(let i=0;i<count;i++){
      const a=layer*count+i,b=layer*count+(i+1)%count
      ix.push(a-count,b-count,b,a-count,b,a)
    }
  }
  const top=pos.length/3;pos.push(0,0,depth/2);normal.push(0,0,1)
  for(let i=0;i<count;i++)ix.push(top,top-count+i,top-count+(i+1)%count)
  const m=new Mesh(device)
  m.setPositions(pos);m.setNormals(normal);m.setIndices(ix);m.update()
  return m
}
export function enamel(rgb){
  const m=new StandardMaterial()
  m.diffuse=new Color().fromString(rgb)
  m.specular=new Color(.21,.23,.2)
  m.gloss=.44
  m.update()
  return m
}
export function glaze(teal){
  const m=new ShaderMaterial({
    uniqueName:'kiln-ball',attributes:{aPosition:SEMANTIC_POSITION,aNormal:SEMANTIC_NORMAL},
    vertexGLSL:`
      attribute vec3 aPosition;
      attribute vec3 aNormal;
      uniform mat4 matrix_model;
      uniform mat4 matrix_viewProjection;
      varying vec3 worldN;
      varying vec3 localN;
      void main(){
        localN=aNormal;
        worldN=mat3(matrix_model)*aNormal;
        gl_Position=matrix_viewProjection*matrix_model*vec4(aPosition,1.);
      }`,
    fragmentGLSL:`
      varying vec3 worldN;
      varying vec3 localN;
      uniform vec3 tone;
      void main(){
        vec3 n=normalize(worldN);
        vec3 axis=normalize(localN);
        vec3 sun=normalize(vec3(-.44,.70,.82));
        float l=clamp(dot(n,sun)*.55+.53,0.,1.);
        vec3 paint=mix(tone*vec3(.42,.22,.26),tone,l);
        paint+=vec3(.14,.19,.13)*smoothstep(.60,1.,l);
        // A ceramic latitude stripe fixed to the rolling ball.
        float band=abs(axis.x+.18*axis.y);
        paint=mix(paint,paint*.48+vec3(.47,.48,.39),1.-smoothstep(.023,.046,abs(band-.56)));
        float shine=dot(n,normalize(vec3(-.4,.49,.80)));
        paint+=vec3(.24,.32,.3)*pow(max(0.,shine),12.);
        paint=mix(paint,vec3(1.,1.,.98),smoothstep(.968,.988,shine));
        vec3 eye=normalize(vec3(0.,.09,1.));
        float rim=pow(1.-clamp(dot(n,eye),0.,1.),2.);
        paint+=rim*vec3(.46,.6,.5);
        paint+=vec3(.07,.12,.13)*smoothstep(.86,1.,dot(n,normalize(vec3(.42,-.84,.25))));
        gl_FragColor=vec4(paint,1.);
      }`
  })
  m.setParameter('tone',teal?[.03,.95,.8]:[1.,.47,.015])
  return m
}
export function shadow(w,h,r,blur,strength){
  const m=new ShaderMaterial({uniqueName:'contact-penumbra',
    attributes:{aPosition:SEMANTIC_POSITION,aUv:SEMANTIC_TEXCOORD0},
    vertexGLSL:`attribute vec3 aPosition;attribute vec2 aUv;uniform mat4 matrix_model;uniform mat4 matrix_viewProjection;
    varying vec2 uv;void main(){uv=aUv;gl_Position=matrix_viewProjection*matrix_model*vec4(aPosition,1.);}`,
    fragmentGLSL:`varying vec2 uv;uniform vec4 bounds;uniform float density;
    void main(){vec2 v=(uv-.5)*(bounds.xy+vec2(2.*bounds.w));
    vec2 q=abs(v)-.5*bounds.xy+vec2(bounds.z);
    float d=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-bounds.z;
    gl_FragColor=vec4(.002,.038,.06,density*(1.-smoothstep(-bounds.w*.8,bounds.w,d)));}`})
  m.setParameter('bounds',[w,h,r,blur]);m.setParameter('density',strength)
  m.blendType=BLEND_NORMAL;m.depthWrite=false;m.cull=CULLFACE_NONE
  return m
}
