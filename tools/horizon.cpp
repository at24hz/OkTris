// 시작 화면의 블랙홀. 출력한 RGB 프레임을 30fps로 인코딩한다.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <random>
#include <vector>
using namespace std;
constexpr int W=512,H=384,N=W*H,frames=180;
constexpr double tau=6.283185307179586;
struct Hit{int pixel;float radius,angle,flux;};
vector<Hit> hits;
float field[256][256],disk[N],light[N],temp[N],bloom[N],ring[N];
unsigned char rgb[N*3];
float mix2(float a,float b,float t){return a+(b-a)*t;}
float noise(float x,float y){
 int i=floor(x),j=floor(y);
 float u=x-i,v=y-j;
 u*=u*(3-2*u);v*=v*(3-2*v);
 return mix2(mix2(field[i&255][j&255],field[(i+1)&255][j&255],u),
             mix2(field[i&255][(j+1)&255],field[(i+1)&255][(j+1)&255],u),v);
}
// 슈바르츠실트 시공간에서 빛을 역추적하고 원반을 통과하는 위치를 기록한다.
void trace(int k,double x,double y){
 const double b=hypot(x,y),incl=.166;
 const double ny=y/b,nx=x/b;
 double cross=atan2(sin(incl),-ny*cos(incl));
 double u=0,v=1/b,phi=0;
 ring[k]=1.8*exp(-abs(b-sqrt(27.))/.045)+.12*exp(-abs(b-5.3)/.45);
 for(int pass=0;pass<3;pass++,cross+=tau/2){
  while(phi<cross){
   double h=min(.017,cross-phi);
   v+=.5*h*u*(3*u-1);u+=h*v;v+=.5*h*u*(3*u-1);
   if(u>.5||u<=0)return;
   phi+=h;
  }
  double r=1/u;
  if(r<5.75||r>24)continue;
  double a=atan2(nx*sin(phi),cos(phi)/cos(incl));
  double doppler=sqrt(1-3/r)/(1+x*cos(incl)/pow(r,1.5));
  double f=pow(7/r,2.95)*min(1.,(24-r)/9)*min(1.,(r-5.75)*2.6)*pow(doppler,2.35);
  hits.push_back({k,float(r),float(a),float(f*(pass?.92:1))});
  if(r>6 && r<15)break;
 }
}
void blur(float *src,float *dst,int count,int n,int stride,int step,int r){
 for(int i=0;i<count;i++){
  int base=i*step;
  float sum=0;
  for(int j=-r;j<n;j++){
   if(j+r<n)sum+=src[base+(j+r)*stride];
   if(j>r)sum-=src[base+(j-r-1)*stride];
   if(j>=0)dst[base+j*stride]=sum/(2*r+1);
  }
 }
}
void render(float t){
 copy(ring,ring+N,disk);
 for(auto h:hits){
  float r=h.radius,a=h.angle;
  float spiral=log(r)*5.4;
  float wind=a+spiral-t;
  float s=sin(wind),c=cos(wind);
  float detail=noise(3*r+1.5*s,3*c+2*sin(a-2*t));
  float flow=noise(1.7*r+.4*c,2*s+cos(a-t));
  float filament=noise(7*r+detail*1.35,5*s+4*cos(a-2*t));
  float density=expf(1.7*flow+1.24*detail+.8*filament+.22*sin(12*r+5*s));
  disk[h.pixel]+=h.flux*1.85*density;
 }
 fill(bloom,bloom+N,0);
 for(int radius:{3,11,32}){
  copy(disk,disk+N,light);
  for(int j=0;j<3;j++){
   blur(light,temp,H,W,1,W,radius);
   blur(temp,light,W,H,W,1,radius);
  }
  for(int i=0;i<N;i++)bloom[i]+=light[i]*(radius==3?.20f:.30f);
 }
 for(int i=0;i<N;i++){
  float f=disk[i],g=bloom[i]*min(1.,.10+f*2.8+hypot(i%W-W/2,i/W-H/2)*.006);
  float channels[]={2.25f*f+2.8f*g,1.04f*f+.82f*g,.49f*f+.34f*g};
  for(int j=0;j<3;j++)rgb[i*3+j]=255*powf(1-expf(-channels[j]),.78);
 }
 fwrite(rgb,1,sizeof(rgb),stdout);
}
int main(int argc,char**){
 mt19937 seed(461);
 for(auto& row:field)for(auto& value:row)value=float(seed())/float(seed.max())-.5;
 for(int i=0;i<N;i++)trace(i,(i%W+.5-W/2)*33/W,(H/2-i/W-.5)*33/W);
 for(int i=0;i<(argc>1?1:frames);i++)render(tau*i/frames);
}
