# 한국누수설비 웹사이트

평택 · 송탄 · 안성 · 오산 지역 **한국누수설비** 소개 페이지입니다.  
HTML, CSS, JavaScript만 사용하는 정적 사이트라서 GitHub Pages에 그대로 올릴 수 있습니다.

전화번호 `010-3760-3837`, 출장 지역, 서비스 이름, 네이버 블로그 주소만 적혀 있습니다. 확인되지 않은 경력 연수, 가격, 후기, 자격, 통계는 넣지 않습니다.

## 로컬에서 보기

저장소 루트에서 실행합니다.

```bash
python3 -m http.server 8080
```

브라우저에서 `http://127.0.0.1:8080` 을 엽니다. `index.html`을 파일로 직접 열어도 동작합니다.

## GitHub Pages로 배포

1. 이 저장소를 GitHub에 올립니다. GitHub에서 새 저장소를 만든 뒤 이 저장소의 `main`(또는 배포에 쓸 브랜치)을 푸시하면 됩니다.
2. GitHub 저장소에서 **Settings → Pages** 로 이동합니다.
3. **Build and deployment** 의 Source를 **Deploy from a branch** 로 둡니다.
4. Branch는 배포할 브랜치, Folder는 **`/ (root)`** 를 선택하고 저장합니다.
5. 잠시 뒤 사이트가 열립니다.
   - 프로젝트 사이트: `https://<계정>.github.io/<저장소>/`
   - 사용자 사이트(`<계정>.github.io` 저장소): `https://<계정>.github.io/`

루트의 `.nojekyll` 파일 때문에 Jekyll이 `_`로 시작하는 파일이나 폴더를 빼지 않습니다. 테마를 켜지 않아도 됩니다.

CSS와 스크립트 경로는 상대 경로입니다. 프로젝트 사이트처럼 주소 중간에 저장소 이름이 끼어도 스타일이 깨지지 않습니다.

## 맞춤 도메인 연결

도메인을 산 뒤에 연결합니다. GitHub 문서 기준으로, **DNS를 바꾸기 전에** 저장소 Pages 설정에 도메인을 먼저 넣고, 가능하면 도메인 소유 확인(verification)도 먼저 하는 편이 안전합니다. 확인보다 DNS가 먼저면 다른 사람이 하위 도메인을 차지할 여지가 있습니다.

### 1. 저장소에 도메인 적기

두 가지 중 하나를 쓰면 됩니다.

- Settings → Pages → **Custom domain** 에 도메인을 입력하고 Save. 브랜치로 배포 중이면 GitHub가 루트에 `CNAME` 파일을 커밋으로 만듭니다.
- 또는 `CNAME.example` 을 복사해 파일 이름을 `CNAME` 으로 바꾸고, 내용 전체를 실제 도메인 한 줄로 바꿉니다. 주석을 넣지 않습니다.

```text
www.example.com
```

`example.com` 처럼 `www` 없는 루트 도메인을 쓸 수도 있습니다. `CNAME` 파일 내용은 그 도메인만 한 줄입니다.

### 2. DNS 레코드

도메인 등록 기관에서 기존에 걸려 있던 루트(`@`) A, AAAA, ALIAS 레코드가 있으면 지우고 아래만 남깁니다. 와일드카드(`*.example.com`) 레코드는 쓰지 않는 것이 좋습니다.

**루트 도메인** (`example.com`) A 레코드. 호스트는 `@` 이거나 비워 둡니다.

| 형식 | 값 |
| --- | --- |
| A | `185.199.108.153` |
| A | `185.199.109.153` |
| A | `185.199.110.153` |
| A | `185.199.111.153` |

IPv6를 쓰려면 AAAA 레코드도 추가합니다. A 레코드는 같이 두는 것이 좋습니다.

| 형식 | 값 |
| --- | --- |
| AAAA | `2606:50c0:8000::153` |
| AAAA | `2606:50c0:8001::153` |
| AAAA | `2606:50c0:8002::153` |
| AAAA | `2606:50c0:8003::153` |

등록 기관이 ALIAS 또는 ANAME을 지원하면, 루트 도메인을 `<계정>.github.io` 로 보내는 레코드 하나로 대신할 수 있습니다.

**www** (`www.example.com`) 를 쓰는 경우:

| 형식 | 호스트 | 값 |
| --- | --- | --- |
| CNAME | `www` | `<계정>.github.io` |

값 끝에 저장소 이름은 붙이지 않습니다. `github.io` 앞에 오는 이름은 GitHub 사용자 이름 또는 조직 이름입니다.

DNS가 퍼지는 데 시간이 걸릴 수 있습니다. GitHub Pages 설정에서 DNS 확인이 끝나면 **Enforce HTTPS** 를 켭니다.

### 3. 검색·공유 주소를 절대 경로로

도메인이 열리면 `index.html` 의 `<head>` 주석을 따라 아래를 실제 주소로 바꿉니다.

- `link rel="canonical"`
- `og:url`
- `og:image` 와 `twitter:image` (`https://도메인/assets/photos/hero/hero_01_jetting_truck.webp`)
- JSON-LD에 `"url": "https://도메인/"` 추가

상대 경로로 넣은 작업차 사진은 페이지 안에서는 열리지만, 카카오톡·페이스북 같은 공유 미리보기는 절대 주소가 있어야 이미지를 가져갑니다.

네이버 서치어드바이저를 쓸 때는 발급받은 확인용 메타 태그를 `<head>`에 넣으면 됩니다.

## 사진

`assets/photos/` 아래 사진은 업체의 [네이버 블로그](https://blog.naver.com/korea_leak_detection) 시공 사례를 편집한 것입니다. 페이지에 보이는 사진만 쓰고, 그림이나 빈 사진 칸은 없습니다.

같은 파일이 폴더에 두 번 들어 있습니다. 화면에는 한 번만 나옵니다.

| 쓰지 않는 파일 | 같은 사진 |
| --- | --- |
| `process/proc_01_visit_truck.webp` | `hero/hero_01_jetting_truck.webp` |
| `process/proc_04_detect.webp` | `leak/leak_02_listening_detection.webp` |
| `process/proc_05_repair.webp` | `plumbing/plumb_06_pipe_cutting.webp` |
| `process/proc_06_finish_toilet.webp` | `plumbing/plumb_03_toilet_installed.webp` |

작업 과정 칸에는 겹치지 않는 `proc_02_inspect.webp`, `proc_03_diagnose_equipment.webp`만 넣었습니다. `alt`는 그 사진이 실제로 보여주는 장면입니다. 사진을 바꿀 때도 없는 작업을 있는 것처럼 적지 않습니다.

대부분의 원본이 세로로 긴 블로그 사진이라, 크게 늘려 배경으로 깔지 않습니다. 히어로는 가로 사진 한 장 아래에 세로 사진 세 장을 붙인 구성입니다.

## 문구를 바꿀 때

전화번호, 지역, 블로그 주소, 서비스 이름은 `index.html`에 있습니다. 전화번호를 바꿀 때는 화면에 보이는 `010-3760-3837`, 링크의 `tel:+821037603837`, 그리고 `<head>` JSON-LD의 `telephone`을 함께 바꿉니다.

검색 결과에 나오는 문장은 `<title>`, `meta name="description"`, Open Graph 태그입니다. 본문을 바꾸면 여기도 같이 맞춥니다.

## 파일

| 파일 | 역할 |
| --- | --- |
| `index.html` | 페이지, 검색 설명, 업체 정보(JSON-LD) |
| `css/style.css` | 화면, 애니메이션. `prefers-reduced-motion` 이면 반복 움직임을 끕니다 |
| `js/main.js` | 섹션 나타나기, 현재 메뉴 표시, 사진 넘기기, 데스크톱 시차 |
| `assets/photos/` | 현장 사진(WebP) |
| `assets/favicon.svg` | 파비콘 |
| `404.html` | 없는 주소 |
| `robots.txt` | 수집 허용 |
| `site.webmanifest` | 브라우저가 사이트 이름을 표시할 때 사용 |
| `.nojekyll` | GitHub Pages가 Jekyll로 가공하지 않게 함 |
| `CNAME.example` | 맞춤 도메인 파일 예시. 이름 그대로는 Pages가 읽지 않습니다 |
