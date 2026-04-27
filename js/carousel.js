// Функция для инициализации карусели
function initCarousel(container) {
  const track = container.querySelector('.card-track');
  const slider = container.querySelector('.card-slider');
  const nextBtn = container.querySelector('.next');
  const prevBtn = container.querySelector('.prev');
  
  if (!track) return;

  let currentPage = 0;
  
  // Поддержка обоих типов карточек
  let totalCards = track.querySelectorAll('.product-card').length;
  if (totalCards === 0) {
    totalCards = track.querySelectorAll('.trustpilot-card').length;
  }
  
  const gap = parseFloat(getComputedStyle(track).gap) || 20;

  // Найти ассоциированные точки (ищем в родительской секции)
  const section = container.closest('section');
  const dotsContainer = section ? section.querySelector('.dots') : null;
  let dots = dotsContainer ? Array.from(dotsContainer.children) : [];

  function getCardStep() {
    const firstCard = track.querySelector('.product-card') || track.querySelector('.trustpilot-card');
    const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : 280;
    return cardWidth + gap;
  }

  function getCardsPerView() {
    const sliderWidth = slider ? slider.getBoundingClientRect().width : 0;
    const step = getCardStep();
    const cards = step > 0 ? Math.floor((sliderWidth + gap) / step) : 1;
    return Math.max(1, Math.min(cards, totalCards));
  }

  function getPageCount() {
    return Math.max(1, Math.ceil(totalCards / getCardsPerView()));
  }

  function buildDots(pageCount) {
    if (!dotsContainer) return;
    if (dots.length === pageCount) return;
    dotsContainer.innerHTML = '';
    dots = [];
    for (let i = 0; i < pageCount; i++) {
      const dot = document.createElement('span');
      dot.addEventListener('click', () => {
        currentPage = i;
        updateCarousel();
      });
      dotsContainer.appendChild(dot);
      dots.push(dot);
    }
  }

  function updateCarousel() {
    const cardsPerView = getCardsPerView();
    const cardTotalWidth = getCardStep();
    const pageCount = getPageCount();
    currentPage = Math.min(Math.max(currentPage, 0), pageCount - 1);
    buildDots(pageCount);
    const offset = -(currentPage * cardsPerView * cardTotalWidth);
    track.style.transform = `translateX(${offset}px)`;
    
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === currentPage);
    });
  }

  // Кнопки навигации 
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const pageCount = getPageCount();
      currentPage = currentPage < pageCount - 1 ? currentPage + 1 : 0;
      updateCarousel();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const pageCount = getPageCount();
      currentPage = currentPage > 0 ? currentPage - 1 : pageCount - 1;
      updateCarousel();
    });
  }

  // Точки навигации
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      currentPage = index;
      updateCarousel();
    });
  });

  // Свайп поддержка
  let touchStartX = 0;
  let touchEndX = 0;

  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, false);

  track.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 50 && nextBtn) {
      nextBtn.click();
    }
    if (touchEndX - touchStartX > 50 && prevBtn) {
      prevBtn.click();
    }
  }, false);

  window.addEventListener('resize', updateCarousel);

  // Инициализация
  updateCarousel();
}

// Инициализация всех каруселей
document.querySelectorAll('.carousel-container').forEach(initCarousel);
