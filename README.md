# SUPER NOPANG: ECLIPSE WONDERLAND (슈퍼 노팡: 이클립스 원더랜드)

**슈퍼마리오 브라더스 원더 × 원더보이 인 몬스터랜드 × 디아블로 II × 다크 판타지 만화(베르세르크 오마주)** 를 융합한 2D 횡스크롤 액션 플랫포머 RPG입니다.

---

## 📦 산출물 구조 (`h:\Workspace\SuperNopang`)

| 경로 | 설명 |
|---|---|
| `dist/SuperNopang.apk` | **즉시 설치·실행 가능한 안드로이드 APK** (Android 8.0~16 지원, 오프라인 완결, 서명 검증 완료, 1.72MB) |
| `docs/GAME_SCENARIO_AND_DESIGN.md` | 전체 게임 시나리오, 3개 스테이지 설계, 장비 업그레이드 트리, 시인성 아트 디렉션 기획서 |
| `docs/concept_art/` | 대표 컨셉 아트 3종 (`key_art_title.jpg`, `concept_nopang_sheet.jpg`, `concept_world_gameplay.jpg`) |
| `game/` | 60fps 2D 게임 엔진 (`index.html`, `src/engine.js`, `src/levels.js`, `src/audio.js`, 추출 완료 투명 스프라이트 29종 + WAV 효과음 12종) |
| `android_app/` | `SuperNopang.apk`를 빌드하는 전체 Android Gradle 소스 프로젝트 (Java + 커스텀 오프라인 에셋 로더 + 노팡 런처 아이콘) |
| `UnityProject/` | 동일한 아트·효과음·C# 스크립트(`NopangController`, `EnemyAI`, `BossMalakor`, `WonderEventManager`, `ShopManager`, `SuperNopangBuilder`)를 포함한 **Unity 2D 프로젝트** |
| `scripts/build_assets.py` | 크로마키 알파 추출·림라이트 보정·고딕 타일셋·런처 아이콘·효과음 생성 파이프라인 |

---

## 📱 안드로이드 단말 설치 방법 (`SuperNopang.apk`)

1. **USB + ADB 설치**:
   ```powershell
   adb install -r "h:\Workspace\SuperNopang\dist\SuperNopang.apk"
   ```
2. **직접 복사 설치**:
   - `h:\Workspace\SuperNopang\dist\SuperNopang.apk` 파일을 안드로이드 폰으로 복사한 뒤 파일 관리자에서 탭하여 설치 ("출처를 알 수 없는 앱 설치" 허용).
   - 가로 모드 고정, 멀티터치 가상 컨트롤(좌/우·입장·마법·대검·점프) 및 효과음/BGM이 오프라인에서 즉시 작동합니다.
3. **인앱 자동 업데이트 (v0.2.0+)**:
   - 앱 실행 시 GitHub Releases(`tradergod/SuperNopang`)의 최신 태그를 자동 확인하며, 타이틀/일시정지 화면의 **🔄 업데이트 확인** 버튼으로 언제든 수동 확인도 가능합니다.
   - 새 버전이 있으면 진행률 표시와 함께 APK를 스트리밍 다운로드한 뒤 Android 기본 설치기를 실행합니다(동일 영구 키스토어 서명으로 기존 앱 위에 그대로 업데이트).

## 💻 PC에서 바로 테스트 플레이하기
```powershell
python -m http.server 8765 --directory "h:\Workspace\SuperNopang\game"
```
브라우저에서 `http://127.0.0.1:8765` 열기:
- 이동: `← / →` 또는 `A / D`
- 점프: `Space / Z / W` (날개 사바톤 착용 시 2단 점프!)
- 대검 베기: `X / J` (드래곤슬레이어 착용 시 검기 파동 발사!)
- 마법: `C / K` (파이어볼 / 썬더)
- 상점/여관 문 진입: `↑ / E`
- 일시정지: `P / Esc`

## 🎮 Unity 엔진에서 열기 & Unity APK 빌드하기
현재 PC에는 Unity Editor가 설치되어 있지 않아 바로 실행 가능한 네이티브 Android APK(`dist/SuperNopang.apk`)를 우선 빌드했으며, 동시에 `UnityProject/` 폴더를 완벽히 준비해 두었습니다.
1. **Unity Hub**에서 Unity 2022.3 LTS (Android Build Support 포함) 설치
2. `Unity Hub → Add project from disk` → `h:\Workspace\SuperNopang\UnityProject` 선택
3. 상단 메뉴 `Tools → SuperNopang → 1. Setup Stage 1 Scene`으로 씬 자동 구성, 또는 `2. Build Android APK`로 Unity Android APK 즉시 빌드!
