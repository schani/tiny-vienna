// Diffuse visibility and the two fluorescent strips on the actual kitchen mesh.
// Run via bake_stand.mjs. Positions in metres relative to the centre of the stand.
#include <embree3/rtcore.h>
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
RTC_NAMESPACE_USE

struct V {
    float x,y,z;
    V operator+(V v) const { return {x+v.x,y+v.y,z+v.z}; }
    V operator-(V v) const { return {x-v.x,y-v.y,z-v.z}; }
    V operator*(float k) const { return {x*k,y*k,z*k}; }
    float dot(V v) const { return x*v.x+y*v.y+z*v.z; }
    V cross(V v) const { return {y*v.z-z*v.y,z*v.x-x*v.z,x*v.y-y*v.x}; }
    V unit() const { return *this*(1.f/std::sqrt(std::max(dot(*this),1e-20f))); }
};
struct Tri { V a,b,c; };
int main(){
    std::vector<Tri> faces;
    Tri t;
    while(fread(&t,sizeof(t),1,stdin)) faces.push_back(t);
    auto device=rtcNewDevice("threads=4");
    auto scene=rtcNewScene(device);
    auto g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
    rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,faces.data(),0,sizeof(V),faces.size()*3);
    auto idx=(unsigned*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,faces.size());
    for(unsigned i=0;i<faces.size()*3;i++) idx[i]=i;
    rtcCommitGeometry(g);
    rtcAttachGeometry(scene,g);
    rtcReleaseGeometry(g);
    rtcCommitScene(scene);
    RTCIntersectContext ctx;
    rtcInitIntersectContext(&ctx);
    auto open=[&](V p,V d,float range){
        RTCRay r{p.x,p.y,p.z,.0003f,d.x,d.y,d.z,0,range,~0u,0,0};
        rtcOccluded1(scene,&ctx,&r);
        return r.tfar>0;
    };
    for(auto [a,b,c]:faces){
        V n=(b-a).cross(c-a).unit();
        V u=n.cross(std::abs(n.y)>.9f ? V{1,0,0}:V{0,1,0}).unit(),v=n.cross(u);
        float ambient=0,lamp=0;
        constexpr int count=96;
        for(int i=0;i<count;i++){
            float s=std::sqrt(fmodf(.75487767f*(i+1),1)),w=fmodf(.5698403f*(i+1),1);
            V p=a*(1-s)+b*(s*w)+c*(s*(1-w))+n*.0007f;
            float r=(i+.5f)/count,angle=i*2.39996323f;
            V d=(u*std::cos(angle)+v*std::sin(angle))*std::sqrt(r)+n*std::sqrt(1-r);
            if(open(p,d,.55f)) ambient+=1;
            V to=V{4*r-2,2.418f,i%2?1.08f:-1.08f}-p;
            float cos=n.dot(to.unit());
            if(cos>0 && to.y>0 && open(p,to,1)) lamp+=cos/(.48f+to.dot(to));
        }
        putchar(std::clamp(int(128*(.39f+.67f*ambient/count+1.25f*lamp/count)),0,255));
    }
    rtcReleaseScene(scene);
    rtcReleaseDevice(device);
}
