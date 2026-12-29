# Codex 101

Codex를 처음 쓰는 사람을 위한 한국어·영어 가이드입니다.
실용적인 예제와 공식 문서 링크를 통해 작은 작업부터 시작하고 결과를 검토하도록 돕습니다.

- [한국어 가이드 보기](https://swhan0329.github.io/codex-101/) · [English](https://swhan0329.github.io/codex-101/en/)
- [활용 사례 살펴보기](https://swhan0329.github.io/codex-101/use-cases.html)
- [일일 점검 및 출처 기록](DAILY_CHECKS.md)
- [공식 문서](https://learn.chatgpt.com/docs)
- [English introduction](README.md)

## 담고 있는 내용

- 시작하기, 프로젝트, 권한, 결과 검토.
- 한국어·영어 프롬프트를 곁들인 실용적인 작업 예제.
- 원문 출처가 연결된 팁과 안내.

## 사이트 파일

- `index.html`에 본문 가이드가 있습니다.
- `use-cases.html`과 `use-cases-data.js`에 활용 사례 목록과 데이터가 있습니다.
- `i18n.js`에 한국어·영어 화면 문구와 가이드 텍스트가 있습니다.

## 통합 사이트 수정 방법

한국어 미리보기는 기본 주소를, 영어 미리보기는 `/codex-101/en/`을 공유하세요. 언어를 바꿔도 현재 읽는 위치는 주소에 남습니다. 빌드 스크립트가 `images/codex-101-ko.jpg`와 `images/codex-101-en.jpg`(1200 × 630)를 사용해 정적 미리보기 태그와 `en/` 아래 두 페이지를 생성합니다.

가이드와 15개 실습, 업무 사례를 같은 화면에서 한국어와 영어로 읽을 수 있습니다. 기존 주소인 `#s7`과 새 주소인 `#practice`, `#lab10`, `use-cases.html#daily-work-brief`로 바로 들어가 볼 수 있습니다.

가이드는 `index.html`의 한국어 기본 본문과 `i18n.js`의 한영 문구를 함께 수정합니다. 실습은 `learning/course.js`, 화면 캡처 경로는 `learning/screens.json`, 화면 구성은 `learning/reader.js`와 `learning/theme.css`에 있습니다. Node.js와 Beautiful Soup 4가 있는 환경에서 `python3 scripts/build-learning.py`를 실행하면 `learning/guide.js`, 정적 사례 요약과 캐시 버전이 갱신됩니다. 배포 전에 두 진입 페이지를 모두 확인하세요.

이 저장소에는 명시된 라이선스가 없습니다.

## 기여하기

[수정 사항이나 예제를 제안해 주세요](https://github.com/swhan0329/codex-101/issues).
한국어와 영어의 의미를 맞추고 원문을 확인하며 [AGENTS.md](AGENTS.md)를 따라 주세요.
