#include <math.h>
#define MIN(a,b) ((a)<(b)?(a):(b))
#define MAX(a,b) ((a)>(b)?(a):(b))
void draw(int w,int h,float* v,int* idx,int n,float* o){
for(int t=0;t<n;t++){
 float *a=v+9*idx[3*t],*b=v+9*idx[3*t+1],*c=v+9*idx[3*t+2];
 float ex=b[0]-a[0],ey=b[1]-a[1],fx=c[0]-a[0],fy=c[1]-a[1],det=ex*fy-ey*fx;
 if(det>=-1e-8)continue;
 int x0=MAX(0,MIN(a[0],MIN(b[0],c[0]))),x1=MIN(w-1,MAX(a[0],MAX(b[0],c[0])));
 int y0=MAX(0,MIN(a[1],MIN(b[1],c[1]))),y1=MIN(h-1,MAX(a[1],MAX(b[1],c[1])));
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
 float u=((x-a[0])*fy-(y-a[1])*fx)/det,r=(ex*(y-a[1])-ey*(x-a[0]))/det,s=1-u-r;
 if(u<0||r<0||s<0)continue;
 float *p=o+7*(x+y*w);
 if(a[2]*s+b[2]*u+c[2]*r>p[0])for(int j=0;j<7;j++)p[j]=a[j+2]*s+b[j+2]*u+c[j+2]*r;
 }
}}
