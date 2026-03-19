---
description: 새로운 프로젝트를 GitHub에 한 번에 업로드하는 자동화 워크플로우 (Windows)
---

# GitHub 레포지토리 자동 생성 및 업로드 스킬

이 워크플로우는 새로운 프로젝트를 시작할 때, 로컬 코드를 복잡한 과정을 거치지 않고 **터미널 명령어 한 번으로 GitHub에 띄우는 과정**을 자동화합니다.

✅ **사전 조건**:
- `git`이 설치되어 있어야 합니다.
- `gh` (GitHub CLI)가 설치되어 있고 터미널에서 `gh auth login` 인증을 마친 상태여야 합니다. 

## 순서

### Step 1. Git 초기화 및 첫 커밋 생성
로컬 폴더를 Git 저장소로 만들고 첫 번째 커밋을 남깁니다.

// turbo
```powershell
git init
git add .
git commit -m "Initial commit"
```

### Step 2. GitHub CLI로 원격 저장소 생성 후 즉시 푸시
`gh` 명령어를 사용해 **현재 폴더 이름**으로 GitHub에 "Public(공개)" 저장소를 만들고 코드를 그대로 밀어 넣습니다.
(※ Windows 환경에서 환경변수 갱신 지연을 고려해, `gh`가 설치된 절대 경로를 사용하여 안전하게 실행합니다.)

// turbo
```powershell
$repoName = (Get-Item .).Name
& "C:\Program Files\GitHub CLI\gh.exe" repo create $repoName --public --source=. --remote=origin --push
```

### 실행 완료 후 결과
위 모든 과정이 오류 없이 동작했다면, 프로젝트 폴더와 동일한 이름의 레포지토리가 본인의 GitHub에 생성되어 코드가 업로드된 상태가 됩니다.
(`https://github.com/자신의아이디/현재폴더이름` 으로 접속해서 확인 가능)
