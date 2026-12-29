// ray tracer for the bake: BVH over triangles; closest hit, any hit. gcc -O3 -march=native -shared -fPIC -fopenmp
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <float.h>
typedef struct {float lo[3],hi[3];int a,n;} Node; // n>0 leaf, else children a,a+1
static Node*N;static int nn;static int*ord;static float*T;static int nt;static const unsigned char*solid;
static float*cen;static int ax;
static int cmp(const void*p,const void*q){float d=cen[3*(*(int*)p)+ax]-cen[3*(*(int*)q)+ax];return (d>0)-(d<0);}
static void box(Node*k,int a,int n){for(int c=0;c<3;c++){k->lo[c]=FLT_MAX;k->hi[c]=-FLT_MAX;}for(int i=a;i<a+n;i++)for(int v=0;v<3;v++)for(int c=0;c<3;c++){float x=T[9*ord[i]+3*v+c];if(x<k->lo[c])k->lo[c]=x;if(x>k->hi[c])k->hi[c]=x;}}
static void build(int id,int a,int n){box(&N[id],a,n);if(n<=4){N[id].a=a;N[id].n=n;return;}float b=-1;for(int c=0;c<3;c++){float d=N[id].hi[c]-N[id].lo[c];if(d>b){b=d;ax=c;}}qsort(ord+a,n,sizeof(int),cmp);int m=n/2,l=nn;nn+=2;N[id].a=l;N[id].n=0;build(l,a,m);build(l+1,a+m,n-m);}
void rt_build(const float*tri,int n,const unsigned char*s){free(N);free(ord);free(T);free(cen);nt=n;T=malloc(36*(size_t)n);memcpy(T,tri,36*(size_t)n);solid=s;N=malloc(sizeof(Node)*(2*n+2));ord=malloc(4*n);cen=malloc(12*n);for(int i=0;i<n;i++){ord[i]=i;for(int c=0;c<3;c++)cen[3*i+c]=(T[9*i+c]+T[9*i+3+c]+T[9*i+6+c])/3;}nn=1;build(0,0,n);}
// closest hit; only triangles with solid[i]&mask; returns triangle or -1
static int hit(const float*o,const float*d,float*tmax,int mask,int any,int skip){float inv[3]={1/d[0],1/d[1],1/d[2]};int st[96],sp=0,best=-1;float t=*tmax;st[sp++]=0;while(sp){Node*k=&N[st[--sp]];float t0=0,t1=t;for(int c=0;c<3;c++){float a=(k->lo[c]-o[c])*inv[c],b=(k->hi[c]-o[c])*inv[c];if(a>b){float x=a;a=b;b=x;}if(a>t0)t0=a;if(b<t1)t1=b;}if(!(t0<=t1*1.00001f+1e-7f))continue;if(!k->n){st[sp++]=k->a;st[sp++]=k->a+1;continue;}for(int i=k->a;i<k->a+k->n;i++){int q=ord[i];if(!(solid[q]&mask)||q==skip)continue;float*p=T+9*q;float e1[3],e2[3],P[3],s[3],Q[3];for(int c=0;c<3;c++){e1[c]=p[3+c]-p[c];e2[c]=p[6+c]-p[c];s[c]=o[c]-p[c];}P[0]=d[1]*e2[2]-d[2]*e2[1];P[1]=d[2]*e2[0]-d[0]*e2[2];P[2]=d[0]*e2[1]-d[1]*e2[0];float D=e1[0]*P[0]+e1[1]*P[1]+e1[2]*P[2];if(fabsf(D)<1e-14f)continue;D=1/D;float u=(s[0]*P[0]+s[1]*P[1]+s[2]*P[2])*D;if(u<-1e-5f||u>1.00001f)continue;Q[0]=s[1]*e1[2]-s[2]*e1[1];Q[1]=s[2]*e1[0]-s[0]*e1[2];Q[2]=s[0]*e1[1]-s[1]*e1[0];float v=(d[0]*Q[0]+d[1]*Q[1]+d[2]*Q[2])*D;if(v<-1e-5f||u+v>1.00001f)continue;float h=(e2[0]*Q[0]+e2[1]*Q[1]+e2[2]*Q[2])*D;if(h>1e-6f&&h<t){t=h;best=q;if(any){*tmax=t;return q;}}}}*tmax=t;return best;}
void rt_closest(const float*o,const float*d,int n,int mask,float*t,int*id){
#pragma omp parallel for schedule(dynamic,512) num_threads(4)
for(int i=0;i<n;i++){float m=1e9;id[i]=hit(o+3*i,d+3*i,&m,mask,0,-1);t[i]=m;}}
// share of the upper world each point sees; rays that go down end on the road at y=0 and see a dim part
void rt_ao(const float*p,const float*nr,int n,int mask,int rays,float far,float*out){
#pragma omp parallel for schedule(dynamic,128) num_threads(4)
for(int i=0;i<n;i++){float s=0,w=0;for(int k=0;k<rays;k++){float z=1-(2*k+1.f)/rays,a=k*2.39996323f+i*0.7f,r=sqrtf(1-z*z);float d[3]={r*cosf(a),z,r*sinf(a)};float c=d[0]*nr[3*i]+d[1]*nr[3*i+1]+d[2]*nr[3*i+2];if(c<=0.02f)continue;float e[3]={d[0],d[1],d[2]};float o[3]={p[3*i]+nr[3*i]*2e-3f,p[3*i+1]+nr[3*i+1]*2e-3f,p[3*i+2]+nr[3*i+2]*2e-3f};float t=far;float L=d[1]>0?1.f:.45f;if(d[1]<0){float g=-o[1]/d[1];if(g<t&&g>0)t=g;}w+=c*L;if(hit(o,e,&t,mask,1,-1)<0)s+=c*L;}out[i]=w>0?s/w:0;}}
