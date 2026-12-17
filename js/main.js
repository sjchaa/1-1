// =========================================================
// 설정값 (README에 적어 둔 기준값)
// =========================================================
const GITHUB_USERNAME = 'sjchaa';   // GitHub 사용자명
const API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`;
const SCROLL_TOP_THRESHOLD = 300;          // 스크롤 탑 버튼 표시 기준(px)
const HEADER_SCROLL_THRESHOLD = 60;        // 네비게이션 배경 변경 기준(px)
const OBSERVER_THRESHOLD = 0.2;            // 스크롤 애니메이션 기준(20% 보이면)
const TYPING_TEXTS = ['웹 개발 입문자', '하나씩 배우는 중', '오늘도 한 줄씩'];

// JS가 실행되면 <html>에 .js 클래스 → 이때만 스크롤 애니메이션용으로 숨김
document.documentElement.classList.add('js');

// =========================================================
// DOM 요소 선택
// =========================================================
const root = document.documentElement;
const header = document.querySelector('#header');
const hamburger = document.querySelector('#hamburger');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const themeToggle = document.querySelector('#theme-toggle');
const scrollTopBtn = document.querySelector('#scroll-top');
const typingEl = document.querySelector('#hero-typing');
const fadeEls = document.querySelectorAll('.fade-in');

const projectsStatus = document.querySelector('#projects-status');
const projectsGrid = document.querySelector('#projects-grid');
const filterButtons = document.querySelector('#filter-buttons');

const form = document.querySelector('#contact-form');
const formSuccess = document.querySelector('#form-success');


// =========================================================
// 흐름 1. 다크 모드: 클릭 → theme 상태 변경 → 전체 색 변경
// =========================================================
const getInitialTheme = () => {
  const saved = localStorage.getItem('theme');
  if (saved) return saved;
  // (보너스) 저장된 값이 없으면 시스템 설정을 따름
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

let theme = getInitialTheme();

const renderTheme = () => {
  root.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  themeToggle.setAttribute('aria-label', theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
};

themeToggle.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', theme);
  renderTheme();
});

renderTheme();


// =========================================================
// 흐름 2. 햄버거 메뉴: 클릭 → 열림 상태 변경 → 메뉴 표시/숨김
// =========================================================
const setMenuOpen = (isOpen) => {
  navMenu.classList.toggle('active', isOpen);
  hamburger.classList.toggle('active', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  hamburger.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
};

hamburger.addEventListener('click', () => {
  setMenuOpen(!navMenu.classList.contains('active'));
});

// 메뉴 링크를 누르면 메뉴 닫기 (이동은 CSS scroll-behavior: smooth)
navLinks.forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
});

// =========================================================
// 스크롤: 네비게이션 배경 + 스크롤 탑 버튼
// =========================================================
const handleScroll = () => {
  const { scrollY } = window;
  header.classList.toggle('scrolled', scrollY >= HEADER_SCROLL_THRESHOLD);
  scrollTopBtn.classList.toggle('visible', scrollY >= SCROLL_TOP_THRESHOLD);
};

window.addEventListener('scroll', handleScroll);
handleScroll();

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// =========================================================
// 스크롤 애니메이션 (Intersection Observer)
// =========================================================
const observer = new IntersectionObserver((entries) => {
  entries.forEach(({ isIntersecting, target }) => {
    if (isIntersecting) {
      target.classList.add('show');
      observer.unobserve(target); // 한 번 나타나면 더 볼 필요 없음
    }
  });
}, { threshold: OBSERVER_THRESHOLD });

fadeEls.forEach((el) => observer.observe(el));

// =========================================================
// (보너스) 타이핑 효과
// =========================================================
const startTyping = () => {
  let textIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const tick = () => {
    const text = TYPING_TEXTS[textIndex];
    charIndex += isDeleting ? -1 : 1;
    typingEl.textContent = text.slice(0, charIndex);

    let delay = isDeleting ? 50 : 110;
    if (!isDeleting && charIndex === text.length) {
      isDeleting = true;
      delay = 1600;                       // 다 쓰면 잠깐 멈춤
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      textIndex = (textIndex + 1) % TYPING_TEXTS.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  };

  tick();
};

startTyping();

// =========================================================
// 흐름 3. GitHub 프로젝트: API 호출 → 상태 변경 → 섹션 렌더링
// 상태: 'loading' | 'success' | 'empty' | 'error'
// =========================================================
const projectsState = {
  status: 'loading',
  repos: [],
  filter: 'All',
};

// 저장소 설명 등 외부 데이터를 innerHTML에 넣기 전에 특수문자 처리
const escapeHTML = (str = '') =>
  str.replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));

const createCardHTML = ({ name, description, language, stargazers_count, html_url }) => `
  <article class="project-card">
    <h3 class="project-name">
      <a href="${html_url}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a>
    </h3>
    <p class="project-desc">${escapeHTML(description ?? '설명이 없습니다.')}</p>
    <div class="project-meta">
      <span class="project-lang">${escapeHTML(language ?? 'etc')}</span>
      <span class="project-stars">⭐ ${stargazers_count}</span>
    </div>
  </article>
`;

const renderFilterButtons = () => {
  const languages = ['All', ...new Set(projectsState.repos.map(({ language }) => language ?? 'etc'))];
  filterButtons.innerHTML = projectsState.status === 'success'
    ? languages
      .map((lang) => `
        <button type="button" class="filter-btn ${lang === projectsState.filter ? 'active' : ''}" data-lang="${escapeHTML(lang)}">
          ${escapeHTML(lang)}
        </button>`)
      .join('')
    : '';
};

const renderProjects = () => {
  const { status, repos, filter } = projectsState;

  projectsStatus.innerHTML = '';
  projectsGrid.innerHTML = '';

  if (status === 'loading') {
    projectsStatus.innerHTML = `
      <div class="status-box">
        <div class="spinner" aria-hidden="true"></div>
        <p>로딩 중...</p>
      </div>`;
  } else if (status === 'error') {
    projectsStatus.innerHTML = `
      <div class="status-box status-error">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <button type="button" class="btn btn-outline" id="retry-btn">다시 시도</button>
      </div>`;
  } else if (status === 'empty') {
    projectsStatus.innerHTML = `
      <div class="status-box">
        <p>표시할 프로젝트가 없습니다.</p>
      </div>`;
  } else {
    const visibleRepos = filter === 'All'
      ? repos
      : repos.filter(({ language }) => (language ?? 'etc') === filter);
    projectsGrid.innerHTML = visibleRepos.map(createCardHTML).join('');
  }

  renderFilterButtons();
};

const setProjectsState = (newState) => {
  Object.assign(projectsState, newState);
  renderProjects();
};

const loadProjects = async () => {
  setProjectsState({ status: 'loading' });
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      // 403(레이트 리밋), 404(아이디 오류) 등도 에러로 처리
      throw new Error(`GitHub API 오류: ${response.status}`);
    }
    const data = await response.json();
    const repos = data.filter(({ fork }) => !fork);   // 포크한 저장소 제외
    setProjectsState({ status: repos.length === 0 ? 'empty' : 'success', repos, filter: 'All' });
  } catch (error) {
    console.error(error);
    setProjectsState({ status: 'error' });
  }
};

// 재시도 버튼은 나중에 생기므로 부모에 이벤트 연결 (이벤트 위임)
projectsStatus.addEventListener('click', (event) => {
  if (event.target.id === 'retry-btn') loadProjects();
});

// (보너스) 흐름 4. 필터: 클릭 → filter 상태 변경 → 목록 다시 렌더링
filterButtons.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-btn');
  if (!button) return;
  setProjectsState({ filter: button.dataset.lang });
});

loadProjects();


// =========================================================
// 흐름 5. 폼 검사: 입력 → 유효성 상태 변경 → 에러 메시지 표시/숨김
// =========================================================
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fields = [
  { id: 'name', validate: (v) => (v === '' ? '이름을 입력해 주세요.' : '') },
  {
    id: 'email',
    validate: (v) => {
      if (v === '') return '이메일을 입력해 주세요.';
      if (!EMAIL_REGEX.test(v)) return '올바른 이메일 형식이 아닙니다. (예: me@example.com)';
      return '';
    },
  },
  { id: 'message', validate: (v) => (v === '' ? '메시지를 입력해 주세요.' : '') },
];

// 한 칸 검사하고 결과를 화면에 반영, 통과하면 true
const validateField = ({ id, validate }) => {
  const input = document.querySelector(`#${id}`);
  const errorEl = document.querySelector(`#${id}-error`);
  const message = validate(input.value.trim());

  errorEl.textContent = message;
  if (message) {
    input.classList.add('invalid');
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.classList.remove('invalid');
    input.removeAttribute('aria-invalid');
  }
  return message === '';
};

// 입력하는 동안: 이미 에러가 난 칸만 다시 검사 (처음부터 빨간 글씨가 뜨지 않게)
fields.forEach((field) => {
  const input = document.querySelector(`#${field.id}`);
  input.addEventListener('input', () => {
    formSuccess.textContent = '';
    if (input.classList.contains('invalid')) validateField(field);
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();   // 새로고침 막기

  const results = fields.map(validateField);
  const isValid = results.every(Boolean);

  if (!isValid) {
    const firstInvalid = form.querySelector('.invalid');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const name = document.querySelector('#name').value.trim();
  formSuccess.textContent = `${name}님, 메시지가 전송되었습니다. 감사합니다!`;
  form.reset();
});
