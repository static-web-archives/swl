const state = {
  articles: [],
  visibleCount: 3,
  selectedCategory: 'all'
};

function getFilteredArticles() {
  if (state.selectedCategory === 'all') {
    return state.articles;
  }

  return state.articles.filter(article =>
    (article.category || '').toLowerCase() === state.selectedCategory
  );
}

async function loadArticles() {
  const manifestRes = await fetch('./articles/articles.json');

  if (!manifestRes.ok) {
    throw new Error(`Could not load articles.json: ${manifestRes.status}`);
  }

  const files = await manifestRes.json();

  const articles = await Promise.all(
    files.map(async (file) => {
      const res = await fetch(`./articles/${file}`);

      if (!res.ok) {
        throw new Error(`Could not load ${file}: ${res.status}`);
      }

      return res.json();
    })
  );

  return articles.sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
}

function articleCard(article, index) {
  return `
    <article class="article-card">
      <div
        class="article-thumb"
        style="background-image:url('${article.image || ''}')"
      ></div>

      <div class="article-content">
        <p class="meta">
          ${article.category || 'Article'} • ${article.date || ''}
        </p>

        <h3>${article.title || ''}</h3>

        <p>${article.excerpt || ''}</p>

        <a href="#" class="text-link" data-index="${index}">
          Read more
        </a>
      </div>
    </article>
  `;
}

function renderArticles() {
  const grid = document.getElementById('articles-grid');
  const btn = document.getElementById('load-more-btn');

  const filteredArticles = getFilteredArticles();

  const visibleArticles = filteredArticles.slice(
    0,
    state.visibleCount
  );

  grid.innerHTML = visibleArticles
    .map(article => {
      const originalIndex = state.articles.indexOf(article);
      return articleCard(article, originalIndex);
    })
    .join('');

  btn.style.display =
    state.visibleCount < filteredArticles.length
      ? 'inline-flex'
      : 'none';
}

function setupCategoryTabs() {
  const tabs = document.querySelectorAll('.category-tab');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));

      tab.classList.add('active');

      state.selectedCategory =
        tab.dataset.category.toLowerCase();

      state.visibleCount = 3;

      renderArticles();
    });
  });
}

function openDialog(article) {
  const dialog = document.getElementById('article-dialog');

  document.getElementById('dialog-image').src =
    article.image || '';

  document.getElementById('dialog-image').alt =
    article.title || '';

  document.getElementById('dialog-meta').textContent =
    `${article.category || 'Article'} • ${article.date || ''}`;

  document.getElementById('dialog-title').textContent =
    article.title || '';

  document.getElementById('dialog-description').textContent =
    article.description ||
    article.excerpt ||
    'No description available.';

  dialog.showModal();
}

async function init() {
  try {
    state.articles = await loadArticles();

    setupCategoryTabs();

    renderArticles();

    document
      .getElementById('load-more-btn')
      .addEventListener('click', () => {
        state.visibleCount += 3;
        renderArticles();
      });

    document
      .getElementById('articles-grid')
      .addEventListener('click', (e) => {
        const link = e.target.closest('[data-index]');

        if (!link) return;

        e.preventDefault();

        const index = Number(link.dataset.index);

        openDialog(state.articles[index]);
      });

    document
      .getElementById('close-dialog')
      .addEventListener('click', () => {
        document
          .getElementById('article-dialog')
          .close();
      });

    document
      .getElementById('article-dialog')
      .addEventListener('click', (e) => {
        if (e.target.id === 'article-dialog') {
          e.target.close();
        }
      });
  } catch (err) {
    document.getElementById('articles-grid').innerHTML =
      `<p>Could not load articles: ${err.message}</p>`;
  }
}

init();