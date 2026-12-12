// صفحة الدخول (تجريبية: مفيش بيانات بتتحفظ)
const login = document.getElementById('login-form');
if (login) {
  login.addEventListener('submit', (e) => {
    e.preventDefault();
    location.href = 'home.html';
  });
}

// عارض الستوريز
const stories = [...document.querySelectorAll('.story')];
const viewer = document.querySelector('.viewer');
if (viewer) {
  const bar = viewer.querySelector('.bar div');
  let current = 0;

  function openStory(i) {
    if (i < 0) i = 0;
    if (i >= stories.length) return closeStory();
    current = i;
    stories[i].classList.add('seen');
    viewer.querySelector('img').src = stories[i].querySelector('img').src;
    viewer.querySelector('b').textContent = stories[i].querySelector('p').textContent;
    viewer.hidden = false;
    bar.classList.remove('run');
    void bar.offsetWidth; // يعيد تشغيل الأنيميشن
    bar.classList.add('run');
  }
  function closeStory() {
    viewer.hidden = true;
    bar.classList.remove('run');
  }

  stories.forEach((story, i) => story.addEventListener('click', () => openStory(i)));
  bar.addEventListener('animationend', () => openStory(current + 1));
  viewer.querySelector('.next').addEventListener('click', () => openStory(current + 1));
  viewer.querySelector('.prev').addEventListener('click', () => openStory(current - 1));
  viewer.querySelector('.close').addEventListener('click', closeStory);
  document.addEventListener('keydown', (e) => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') closeStory();
    if (e.key === 'ArrowRight') openStory(current + 1);
    if (e.key === 'ArrowLeft') openStory(current - 1);
  });
}

// حفظ اللايكات والكومنتات في المتصفح
let data = {};
try { data = JSON.parse(localStorage.getItem('mennagram')) || {}; } catch (e) {}
function store() {
  try { localStorage.setItem('mennagram', JSON.stringify(data)); } catch (e) {}
}
function toast(text) {
  const box = document.createElement('div');
  box.className = 'toast';
  box.textContent = text;
  document.body.append(box);
  setTimeout(() => box.remove(), 2000);
}

document.querySelectorAll('.post').forEach((post, index) => {
  const state = data[index] || (data[index] = { liked: false, saved: false, comments: [] });
  const likeButton = post.querySelector('.like');
  const count = post.querySelector('.likes span');
  let liked = false;

  function setLike(value) {
    liked = value;
    likeButton.classList.toggle('liked', liked);
    likeButton.firstElementChild.className = (liked ? 'fa-solid' : 'fa-regular') + ' fa-heart';
    count.textContent = liked ? '1 like' : '0 likes';
    state.liked = liked;
    store();
  }

  likeButton.addEventListener('click', () => setLike(!liked));
  post.querySelector('.post-img').addEventListener('dblclick', () => setLike(true));

  const input = post.querySelector('.add-comment input');
  post.querySelector('.comment').addEventListener('click', () => input.focus());
  post.querySelector('.add-comment').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    state.comments.push(text);
    store();
    addComment(text);
    input.value = '';
  });

  function addComment(text) {
    const item = document.createElement('li');
    item.dir = 'auto';
    item.textContent = 'menna: ' + text;
    post.querySelector('.comments').append(item);
  }

  const saveButton = post.querySelector('.save');
  function showSaved() {
    saveButton.firstElementChild.className = (state.saved ? 'fa-solid' : 'fa-regular') + ' fa-bookmark';
  }
  saveButton.addEventListener('click', () => {
    state.saved = !state.saved;
    store();
    showSaved();
  });

  // استرجاع المحفوظ
  setLike(state.liked);
  showSaved();
  state.comments.forEach(addComment);

  post.querySelector('.share').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast('Link copied');
    } catch (e) {
      toast('Could not copy the link');
    }
  });
});
