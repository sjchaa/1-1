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

