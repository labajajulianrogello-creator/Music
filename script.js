let current = 0;
function loadAlbums() {
  return JSON.parse(localStorage.getItem("albums")) || [];
}

let albums = loadAlbums();
let currentAlbum = 0;

const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const progress = document.getElementById("progress");

function formatTime(time) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${seconds}`;
}

audio.addEventListener("play", () => {
  playBtn.innerText = "⏸";
});

audio.addEventListener("pause", () => {
  playBtn.innerText = "▶";
});

function saveAlbums() {
  localStorage.setItem("albums", JSON.stringify(albums));
}

function load(index) {
  const song = songs[index];
  audio.src = song.src;
  document.getElementById("title").innerText = song.title;
  progress.value = 0;
}

function playPause() {
  const mainBtn = document.querySelector(".info button");

  if (audio.paused) {
    audio.play();
    playBtn.innerText = "⏸";
    if (mainBtn) mainBtn.innerText = "⏸ Pause";
  } else {
    audio.pause();
    playBtn.innerText = "▶";
    if (mainBtn) mainBtn.innerText = "▶ Play";
  }
}

function next() {
  current = (current + 1) % songs.length;
  load(current);
  audio.play();
}

function prev() {
  current = (current - 1 + songs.length) % songs.length;
  load(current);
  audio.play();
}

function save() {
  localStorage.setItem("albums", JSON.stringify(albums));
}

function createAlbum() {
  const name = document.getElementById("albumName").value;
  const cover = document.getElementById("albumCover").value;

  if (!name || !cover) return;

  albums = loadAlbums();

  albums.push({
    name,
    cover,
    songs: []
  });

  saveAlbums();

  document.getElementById("albumName").value = "";
  document.getElementById("albumCover").value = "";

  renderAlbums();
  navigate("albums");
}

function addSong() {
  const title = document.getElementById("songTitle").value;
  const src = document.getElementById("songFile").value;

  if (!title || !src) return;

  const artist = prompt("Enter artist name:") || "Unknown Artist";

  const tempAudio = new Audio(src);

  tempAudio.addEventListener("loadedmetadata", () => {
    const minutes = Math.floor(tempAudio.duration / 60);
    const seconds = Math.floor(tempAudio.duration % 60)
      .toString()
      .padStart(2, "0");

    albums[currentAlbum].songs.push({
      title,
      artist,
      src,
      time: `${minutes}:${seconds}`
    });

    save();
    renderSongs();
  });
}

function removeSong(index, event) {
  event.stopPropagation();
  albums[currentAlbum].songs.splice(index, 1);
  save();
  renderSongs();
}

function renderSongs() {
  const container = document.getElementById("songs");
  container.innerHTML = "";

  if (!albums[currentAlbum]) return;

  albums[currentAlbum].songs.forEach((song, i) => {
    const row = document.createElement("div");
    row.classList.add("row", "song");

    row.innerHTML = `
  <span>${i + 1}</span>
  <span>${song.title}</span>

  <span class="song-actions">
    ${song.time}

    <div class="song-menu">
      <button onclick="toggleSongMenu(event, ${i})">⋮</button>

      <div class="menu" id="song-menu-${i}">
        <p onclick="renameSong(${i}, event)">Rename</p>
        <p onclick="removeSong(${i}, event)">Delete</p>
      </div>
    </div>
  </span>
`;

    row.onclick = (e) => {
  if (e.target.closest(".song-menu")) return;

  document.querySelectorAll(".song").forEach(s => s.classList.remove("active"));
  row.classList.add("active");

  current = i;

  audio.src = song.src;
  audio.play();

  document.getElementById("title").innerText = song.title;
  document.getElementById("artistName").innerText =
    song.artist || albums[currentAlbum].name;

    document.getElementById("currentTime").innerText = "0:00";
    progress.value = 0;

    playBtn.innerText = "⏸";

  const mainBtn = document.querySelector(".info button");
  if (mainBtn) mainBtn.innerText = "⏸ Pause";
};

    container.appendChild(row);
  });
}

function navigate(page) {
  const header = document.querySelector(".header");
  const table = document.querySelector(".table");
  const albumsView = document.getElementById("albumsView");
  const createAlbum = document.getElementById("createAlbumSection");
  const addBtn = document.getElementById("addBtn");

  header.style.display = "none";
  table.style.display = "none";
  albumsView.style.display = "none";
  createAlbum.style.display = "none";
  addBtn.style.display = "none";

  if (page === "albums") {
    albumsView.style.display = "grid";
    createAlbum.style.display = "flex";
  }

  if (page === "playlist") {
    header.style.display = "flex";
    table.style.display = "block";
    addBtn.style.display = "flex";
  }

  if (page === "songs") {
    table.style.display = "block";
  }
}

function renderAlbums() {
  const container = document.getElementById("albumsView");

  albums = loadAlbums();

  container.innerHTML = "";

  if (albums.length === 0) {
    container.innerHTML = "<p>No albums yet</p>";
    return;
  }

  albums.forEach((album, index) => {
    const div = document.createElement("div");
    div.classList.add("album-card");

    div.innerHTML = `
      <div class="album-image">
        <img src="${album.cover}">
        <div class="album-menu">
          <button onclick="toggleMenu(event, ${index})">⋮</button>
          <div class="menu" id="menu-${index}">
            <p onclick="renameAlbum(${index}, event)">Rename</p>
            <p onclick="deleteAlbum(${index}, event)">Delete</p>
          </div>
        </div>
      </div>

      <div class="album-bottom">
        <h4>${album.name}</h4>
        <p>${album.songs.length} songs</p>
      </div>
    `;

    div.onclick = () => {
      currentAlbum = index;

      document.getElementById("cover").src = album.cover;
      document.getElementById("miniCover").src = album.cover;
      document.getElementById("artist").innerText = album.name;

      document.getElementById("albumInfo").innerText =
        `Album • ${album.songs.length} songs`;

      renderSongs();
      navigate("playlist");
    };

    container.appendChild(div);
  });
}

function toggleMenu(event, index) {
  event.stopPropagation();

  const menu = document.getElementById(`menu-${index}`);

  document.querySelectorAll(".menu").forEach(m => {
    if (m !== menu) m.style.display = "none";
  });

  menu.style.display = menu.style.display === "block" ? "none" : "block";
}

function renameAlbum(index, event) {
  event.stopPropagation();

  const newName = prompt("Enter new album name:");
  if (!newName) return;

  albums[index].name = newName;
  save();
  renderAlbums();
}

function deleteAlbum(index, event) {
  event.stopPropagation();

  albums = loadAlbums();
  albums.splice(index, 1);

  saveAlbums();
  renderAlbums();
}

audio.addEventListener("timeupdate", () => {
  if (audio.duration) {
    progress.value = (audio.currentTime / audio.duration) * 100;

    document.getElementById("currentTime").innerText =
      formatTime(audio.currentTime);

    document.getElementById("duration").innerText =
      formatTime(audio.duration);
  }
});

audio.addEventListener("timeupdate", () => {
  if (audio.duration) {
    progress.value = (audio.currentTime / audio.duration) * 100;
  }
});

progress.addEventListener("input", () => {
  if (audio.duration) {
    audio.currentTime = (progress.value / 100) * audio.duration;
  }
});

function openModal() {
  document.getElementById("modal").style.display = "flex";
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
}

function toggleSongMenu(event, index) {
  event.stopPropagation();

  const menu = document.getElementById(`song-menu-${index}`);

  document.querySelectorAll(".menu").forEach(m => {
    if (m !== menu) m.style.display = "none";
  });

  menu.style.display = menu.style.display === "block" ? "none" : "block";
}

function renameSong(index, event) {
  event.stopPropagation();

  const newName = prompt("Enter new song name:");
  if (!newName) return;

  albums[currentAlbum].songs[index].title = newName;

  save();
  renderSongs();
}

document.querySelectorAll(".song").forEach(s => s.classList.remove("active"));
row.classList.add("active");

load(current);
renderAlbums();
navigate("albums"); 