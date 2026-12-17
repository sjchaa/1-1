// =========================================================
// 설정값 (README에 적어 둔 기준값)
// =========================================================
const GITHUB_USERNAME = 'your-github-id';   // ← 본인 GitHub 아이디로 바꾸기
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
