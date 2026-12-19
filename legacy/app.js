const onlineFriends = [
  'Priya',
  'Jay',
  'Nina',
  'Karan',
  'Riya'
];

const suggestions = [
  'DODOHI',
  'Akash Roy',
  'Meera Joshi',
  'Dev Trivedi'
];

const posts = [
  {
    author: 'Siddhinath Chakraborty',
    handle: 'Student • B.Tech in CSEAIML',
    text: 'Building a clean social networking UI with profile, feed, and activity panels today.',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80 ',
    avatar: 'https://i.pravatar.cc/300?img=2 ',
    likes: 120,
    comments: ['Looks great!']
  },
  {
    author: 'Priya',
    handle: 'Frontend Developer',
    text: 'Proud to share the first version of our social app concept.',
    image: ' https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
    avatar: 'https://i.pravatar.cc/300?img=1 ',
    likes: 118,
    comments: ['Nice design!']
  },
  {
    author: 'Sayan',
    handle: 'Backend Developer',
    text: 'Proud to share the first experience to work with GOOGLE.',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80',
    avatar: 'https://i.pravatar.cc/300?img=3',
    likes: 800,
    comments: ['Wow, Great acheivement!']
  }
];

const onlineList = document.getElementById('onlineList');
const suggestionsList = document.getElementById('suggestionsList');
const feed = document.getElementById('feed');
const searchBtn = document.getElementById('searchBtn');
const friendSearch = document.getElementById('friendSearch');
const statusInput = document.getElementById('statusInput');
const postBtn = document.getElementById('postBtn');
const uploadImage = document.getElementById('uploadImage');
const imagePreview = document.getElementById('imagePreview');
const liveMessage = document.getElementById('liveMessage');

function renderOnlineFriends() {
  onlineList.innerHTML = onlineFriends.map(name => `<li>${name} <span>● online</span></li>`).join('');
}

function renderSuggestions() {
  suggestionsList.innerHTML = suggestions.map(name => `<li>${name}</li>`).join('');
}

function renderPosts() {
  feed.innerHTML = posts.map((post, index) => `
    <article class="post">
      <div class="post-header">
        <img src="${post.avatar}" alt="${post.author}" />
        <div>
          <strong>${post.author}</strong><br />
          <small>${post.handle}</small>
        </div>
      </div>
      <div class="post-content">
        <p>${post.text}</p>
        ${post.image ? `<img src="${post.image}" alt="Post media" />` : ''}
      </div>
      <div class="stats-row">
        <span>${post.likes} likes</span>
        <span>${post.comments.length} comments</span>
      </div>
      <div class="post-actions">
        <button data-action="like" data-index="${index}">👍 Like (${post.likes})</button>
        <button data-action="comment" data-index="${index}">💬 Comment</button>
      </div>
      <div class="comment-box">
        <input data-comment-input="${index}" type="text" placeholder="Write a comment..." />
        <button data-action="submit-comment" data-index="${index}">Post</button>
      </div>
      <ul class="comment-list">
        ${post.comments.map(comment => `<li>${comment}</li>`).join('')}
      </ul>
    </article>
  `).join('');
}

function addPost(text, image = '') {
  if (!text.trim() && !image) return;

  posts.unshift({
    author: 'Siddhinath Chakraborty',
    handle: 'Student • B.Tech in CSEAIML',
    text: text.trim() || 'Shared a new photo.',
    image,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    likes: 0,
    comments: []
  });

  liveMessage.textContent = 'New post added to the Faceback feed.';
  renderPosts();
}

function searchFriends() {
  const term = friendSearch.value.trim().toLowerCase();

  if (!term) {
    liveMessage.textContent = 'Type a friend name to search suggestions.';
    return;
  }

  const match = suggestions.find(name => name.toLowerCase().includes(term));
  liveMessage.textContent = match
    ? `Found friend: ${match}`
    : 'No matching friend found in suggestions.';
}

uploadImage.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function () {
    imagePreview.innerHTML = `<img src="${reader.result}" alt="preview" />`;
  };
  reader.readAsDataURL(file);
});

postBtn.addEventListener('click', () => {
  const text = statusInput.value.trim();
  const image = imagePreview.querySelector('img')?.src || '';
  addPost(text, image);
  statusInput.value = '';
  imagePreview.innerHTML = '';
  uploadImage.value = '';
});

searchBtn.addEventListener('click', searchFriends);
friendSearch.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    searchFriends();
  }
});

feed.addEventListener('click', (event) => {
  const action = event.target.dataset.action;
  const index = Number(event.target.dataset.index);

  if (!Number.isInteger(index)) return;

  if (action === 'like') {
    posts[index].likes += 1;
    liveMessage.textContent = 'You liked this post.';
    renderPosts();
  }

  if (action === 'comment') {
    const input = feed.querySelector(`[data-comment-input="${index}"]`);
    input?.focus();
    liveMessage.textContent = 'Comment box ready for your message.';
  }

  if (action === 'submit-comment') {
    const input = feed.querySelector(`[data-comment-input="${index}"]`);
    const comment = input?.value.trim();

    if (!comment) {
      liveMessage.textContent = 'Please type a comment first.';
      return;
    }

    posts[index].comments.push(comment);
    liveMessage.textContent = 'Your comment was posted.';
    renderPosts();
  }
});

renderOnlineFriends();
renderSuggestions();
renderPosts();
