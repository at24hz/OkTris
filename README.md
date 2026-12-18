# OkTris

우주 토끼 모찌와 함께 줄을 지우는 터치 블록 퍼즐입니다. 탭으로 회전하고 좌우로 밀어 이동합니다. 아래로 밀면 빠르게 내려갑니다. HOLD는 한 번 보관하고 DROP은 즉시 착지합니다. 키보드는 방향키, C, 스페이스바, Esc를 사용합니다.

## 실행과 검사

Node 22.18 이상에서 다음 명령을 실행합니다.

```sh
npm install
npm run dev
```

개발 주소는 http://localhost:5173/OkTris/ 입니다. `npm run dev`로 실행할 때만 시작 화면에 **모찌 댄스 미리보기**가 표시됩니다. 배포판에서는 효과를 켜고 네 줄을 동시에 지우면 모찌가 춤을 춥니다.

npm test로 게임 규칙을 확인합니다. npm run build로 dist를 생성합니다. npx playwright install webkit 이후 npm run e2e로 화면 전환과 오프라인 재실행을 확인합니다. node preview.mjs는 상위 폴더에 오프라인 미리보기 HTML을 생성합니다.

## 배포

GitHub Pages의 배포 소스를 GitHub Actions로 선택하면 main 푸시 시 테스트와 배포가 진행됩니다. iPhone Safari에서 배포 주소를 열고 공유 메뉴에서 홈 화면에 추가하세요. 첫 접속 시 캐시 저장이 끝나면 오프라인에서도 실행할 수 있습니다.

## 글꼴 및 업데이트

버튼과 점수판은 SIL Open Font License 1.1로 제공되는 주아체를 사용합니다. [글꼴 라이선스](public/OFL.txt)를 참조하세요.

GitHub Pages 배포 후 게임을 열거나 다시 볼 때, 온라인으로 전환할 때, 열린 화면에서 30초마다 최신 버전을 확인합니다. 새 파일이 모두 저장되면 시작 화면에서 자동으로 갱신합니다. 플레이 중에는 게임 종료까지 적용을 미룹니다.

## 블랙홀 배경 영상

시작 화면의 무음 영상은 512×384 해상도로 6초간 반복됩니다. 게임 중이거나 효과 설정이 꺼져 있으면 재생을 멈춥니다. 블랙홀 주변 광선을 수치 계산하고 원반의 색과 밝기, 가스의 흐름은 시각 효과로 표현했습니다. C++17과 FFmpeg가 있으면 아래 명령으로 다시 렌더링할 수 있습니다.

```sh
c++ -O3 -std=c++17 tools/horizon.cpp -o /tmp/oktris-horizon
/tmp/oktris-horizon | ffmpeg -y -f rawvideo -pix_fmt rgb24 -s 512x384 -r 30 -i - -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart public/horizon.mp4
/tmp/oktris-horizon still | ffmpeg -y -f rawvideo -pix_fmt rgb24 -s 512x384 -i - -frames:v 1 public/horizon.jpg
```
