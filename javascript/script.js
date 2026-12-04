/**
 * LT Fight — lógica principal
 * Os vídeos adicionados por link são guardados no localStorage.
 * Arquivos locais funcionam somente enquanto a página estiver aberta.
 */
"use strict";

const STORAGE_KEY = "ltfight-videos-v3";
const MAX_FILE_SIZE = 250 * 1024 * 1024; // 250 MB

const defaultVideos = [
  { id: "v1", title: "Combate épico no octógono", creator: "Arena Fight", category: "MMA", views: "128 mil visualizações", age: "há 2 dias", duration: "12:48", emoji: "🥊", tone: "mma", tag: "MMA" },
  { id: "v2", title: "Os melhores nocautes do boxe", creator: "Boxe Brasil", category: "Boxe", views: "86 mil visualizações", age: "há 5 dias", duration: "08:32", emoji: "🥊", tone: "box", tag: "BOXE" },
  { id: "v3", title: "Duelo de campeões — luta livre", creator: "Fight Zone", category: "Luta Livre", views: "54 mil visualizações", age: "há 1 semana", duration: "15:06", emoji: "🤼", tone: "wrestle", tag: "LUTA LIVRE" },
  { id: "v4", title: "Técnicas e golpes de Muay Thai", creator: "Dojo Channel", category: "Muay Thai", views: "32 mil visualizações", age: "há 3 dias", duration: "10:21", emoji: "🥋", tone: "thai", tag: "MUAY THAI" },
  { id: "v5", title: "Batalha lendária de anime", creator: "Otaku Combate", category: "Anime", views: "210 mil visualizações", age: "há 1 dia", duration: "06:55", emoji: "⚡", tone: "anime", tag: "ANIME" },
  { id: "v6", title: "Treino de defesa e esquiva", creator: "Fight Academy", category: "MMA", views: "19 mil visualizações", age: "há 2 semanas", duration: "09:14", emoji: "🥋", tone: "train", tag: "TREINO" },
  { id: "yt1", title: "Magna Vs Dante", creator: "YouTube", category: "Outros", views: "Vídeo adicionado", age: "", duration: "YOUTUBE", emoji: "▶️", tone: "mma", tag: "YOUTUBE", url: "https://youtu.be/rXcajwQ-p5g?si=BFqWvhBICZtDZKzK" },
  { id: "yt2", title: "Luta MMA", creator: "YouTube", category: "Outros", views: "Vídeo adicionado", age: "", duration: "YOUTUBE", emoji: "▶️", tone: "mma", tag: "YOUTUBE", url: "https://youtu.be/VQq7TAsCTIQ?si=CwdvQLnBqnEYnl2_" },
  { id: "yt3", title: "As 5 Maiores lutas de boxe", creator: "YouTube", category: "Outros", views: "Vídeo adicionado", age: "", duration: "YOUTUBE", emoji: "▶️", tone: "mma", tag: "YOUTUBE", url: "https://youtu.be/oi-homhXLTY?si=Vl_PxSVj14sBGEgj" },
  { id: "yt4", title: "Demon Slayer Edit", creator: "YouTube", category: "Outros", views: "Vídeo adicionado", age: "", duration: "YOUTUBE", emoji: "▶️", tone: "mma", tag: "YOUTUBE", url: "https://youtu.be/k_CxMefC7mA?si=PPeMyen4_4Lj_p6P" }
];

function loadSavedVideos() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data.filter(item => item && item.id && item.title && item.category) : [];
  } catch (error) {
    console.warn("Não foi possível carregar os vídeos salvos:", error);
    return [];
  }
}

let savedVideos = loadSavedVideos();
let videos = [...savedVideos, ...defaultVideos];
let activeCategory = "Todos";
let toastTimer;

const elements = {
  grid: document.getElementById("grid"),
  search: document.getElementById("search"),
  count: document.getElementById("count"),
  player: document.getElementById("player"),
  videoTitle: document.getElementById("videoTitle"),
  addForm: document.getElementById("addForm"),
  videoFile: document.getElementById("videoFile"),
  videoUrl: document.getElementById("videoUrl")
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function render() {
  const query = elements.search.value.toLocaleLowerCase("pt-BR").trim();
  const filtered = videos.filter(video => {
    const categoryMatch = activeCategory === "Todos" || video.category === activeCategory;
    const searchableText = `${video.title} ${video.creator} ${video.category}`.toLocaleLowerCase("pt-BR");
    return categoryMatch && searchableText.includes(query);
  });

  elements.count.textContent = `${String(filtered.length).padStart(2, "0")} ${filtered.length === 1 ? "VÍDEO" : "VÍDEOS"}`;

  elements.grid.innerHTML = filtered.length ? filtered.map(video => `
    <article class="card" data-id="${escapeHtml(video.id)}" tabindex="0" role="button"
      aria-label="Assistir ${escapeHtml(video.title)}">
      <div class="thumb" data-tone="${escapeHtml(video.tone || "mma")}">
        <span class="thumb-label">${escapeHtml(video.tag || video.category)}</span>
        <span class="thumb-art" aria-hidden="true">${escapeHtml(video.emoji || "🥊")}</span>
        <span class="duration">${escapeHtml(video.duration || "NOVO")}</span>
        <button class="play" type="button" tabindex="-1" aria-label="Reproduzir ${escapeHtml(video.title)}">▶</button>
      </div>
      <div class="info">
        <div class="avatar" aria-hidden="true">${escapeHtml((video.creator || "L").charAt(0).toUpperCase())}</div>
        <div>
          <h3>${escapeHtml(video.title)}</h3>
          <p>${escapeHtml(video.creator || "LT Fight")}<br>
          ${escapeHtml(video.views || "Adicionado agora")}${video.age ? " · " + escapeHtml(video.age) : ""}</p>
        </div>
      </div>
    </article>
  `).join("") : `<div class="empty">Nenhum vídeo encontrado. Tente outra pesquisa ou modalidade.</div>`;
}

function showModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add("show");
  document.body.style.overflow = "hidden";
  modal.querySelector("button, input, select")?.focus();
}

function hideModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove("show");
  if (!document.querySelector(".overlay.show")) document.body.style.overflow = "";

  if (id === "videoModal") {
    elements.player.replaceChildren();
    const placeholder = document.createElement("div");
    placeholder.className = "player-placeholder";
    placeholder.innerHTML = "🥊<br>Selecione um vídeo para assistir.";
    elements.player.appendChild(placeholder);
  }
}

function getYouTubeId(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || null;
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (url.pathname.startsWith("/shorts/") || url.pathname.startsWith("/embed/")) {
        return url.pathname.split("/")[2] || null;
      }
      return url.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

function playVideo(id) {
  const video = videos.find(item => item.id === id);
  if (!video) return;

  elements.videoTitle.textContent = video.title;
  elements.player.replaceChildren();

  if (video.fileUrl) {
    const player = document.createElement("video");
    player.src = video.fileUrl;
    player.controls = true;
    player.autoplay = true;
    player.playsInline = true;
    player.preload = "metadata";
    elements.player.appendChild(player);
  } else if (video.url) {
    const youtubeId = getYouTubeId(video.url);
    if (!youtubeId) {
      showPlayerMessage("Não foi possível reconhecer esse link. Informe um endereço válido do YouTube.");
    } else {
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1`;
      frame.title = video.title;
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.allowFullscreen = true;
      frame.loading = "lazy";
      elements.player.appendChild(frame);
    }
  } else {
    showPlayerMessage("🥊\nPrévia demonstrativa.\nAdicione um link ou arquivo para reproduzir o vídeo.");
  }

  showModal("videoModal");
}

function showPlayerMessage(message) {
  const placeholder = document.createElement("div");
  placeholder.className = "player-placeholder";
  placeholder.textContent = message;
  elements.player.appendChild(placeholder);
}

function saveVideos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedVideos));
    return true;
  } catch (error) {
    console.warn("Não foi possível salvar no navegador:", error);
    return false;
  }
}

function updateCategoryButtons(selectedButton) {
  document.querySelectorAll(".chip").forEach(button => {
    const active = button === selectedButton;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

document.querySelectorAll(".chip").forEach(button => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.cat || "Todos";
    updateCategoryButtons(button);
    render();
  });
});

elements.search.addEventListener("input", render);

document.getElementById("clear").addEventListener("click", () => {
  elements.search.value = "";
  render();
  elements.search.focus();
});

elements.grid.addEventListener("click", event => {
  const card = event.target.closest(".card");
  if (card) playVideo(card.dataset.id);
});

elements.grid.addEventListener("keydown", event => {
  if ((event.key === "Enter" || event.key === " ") && event.target.classList.contains("card")) {
    event.preventDefault();
    playVideo(event.target.dataset.id);
  }
});

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => hideModal(button.dataset.close));
});

document.querySelectorAll(".overlay").forEach(overlay => {
  overlay.addEventListener("click", event => {
    if (event.target === overlay) hideModal(overlay.id);
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.querySelectorAll(".overlay.show").forEach(modal => hideModal(modal.id));
  }
});

document.getElementById("addBtn").addEventListener("click", () => showModal("addModal"));
document.getElementById("profileBtn").addEventListener("click", () => showModal("profileModal"));

elements.videoFile.addEventListener("change", () => {
  if (elements.videoFile.files.length) elements.videoUrl.value = "";
});
elements.videoUrl.addEventListener("input", () => {
  if (elements.videoUrl.value.trim()) elements.videoFile.value = "";
});

elements.addForm.addEventListener("submit", event => {
  event.preventDefault();

  const file = elements.videoFile.files[0];
  const url = elements.videoUrl.value.trim();
  const title = document.getElementById("title").value.trim();
  const creator = document.getElementById("creator").value.trim() || "Meu canal";
  const category = document.getElementById("category").value;

  if (!file && !url) {
    showToast("Escolha um arquivo de vídeo ou informe um link do YouTube.");
    return;
  }
  if (file && !file.type.startsWith("video/")) {
    showToast("Selecione um arquivo de vídeo válido.");
    return;
  }
  if (file && file.size > MAX_FILE_SIZE) {
    showToast("O arquivo ultrapassa o limite de 250 MB.");
    return;
  }
  if (url && !getYouTubeId(url)) {
    showToast("Informe um link válido do YouTube.");
    return;
  }

  const toneByCategory = {
    "MMA": "mma", "Boxe": "box", "Luta Livre": "wrestle",
    "Muay Thai": "thai", "Anime": "anime"
  };

  const item = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    creator,
    category,
    views: "Adicionado agora",
    age: "",
    duration: "NOVO",
    emoji: category === "Anime" ? "⚡" : "🥊",
    tone: toneByCategory[category] || "mma",
    tag: category.toUpperCase()
  };

  if (file) {
    item.fileUrl = URL.createObjectURL(file);
    item.temporaryFile = true;
    videos.unshift(item);
    showToast("Vídeo adicionado! Ele ficará disponível somente nesta sessão.");
  } else {
    item.url = url;
    savedVideos.unshift(item);
    const persisted = saveVideos();
    videos.unshift(item);
    showToast(persisted ? "Vídeo publicado e salvo neste navegador!" : "Vídeo adicionado, mas não foi possível salvá-lo no navegador.");
  }

  activeCategory = "Todos";
  const allButton = document.querySelector('.chip[data-cat="Todos"]');
  if (allButton) updateCategoryButtons(allButton);
  elements.search.value = "";
  render();
  elements.addForm.reset();
  hideModal("addModal");
});

document.getElementById("voice").addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast("Seu navegador não oferece pesquisa por voz. Use a barra de pesquisa.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "pt-BR";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onresult = event => {
    elements.search.value = event.results[0][0].transcript;
    render();
  };
  recognition.onerror = () => showToast("Não foi possível reconhecer sua voz. Tente novamente.");
  recognition.start();
});

render();
