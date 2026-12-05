
const photoCache = new Map();

async function fetchPlacePhoto(place) {
  if (photoCache.has(place)) {
    return photoCache.get(place);
  }

  const params = new URLSearchParams({
    action: "query",
    titles: place,
    redirects: "1",
    prop: "pageimages|info",
    inprop: "url",
    piprop: "thumbnail",
    pilicense: "free",
    pithumbsize: "900",
    format: "json",
    formatversion: "2",
    origin: "*"
  });

  try {
    const response = await fetch(
      "https://ja.wikipedia.org/w/api.php?" + params
    );

    if (!response.ok) return null;

    const data = await response.json();
    const page = data.query?.pages?.[0];

    if (!page?.thumbnail?.source) return null;

    const photo = {
      src: page.thumbnail.source,
      title: page.title,
      source: page.fullurl
    };

    photoCache.set(place, photo);

    return photo;

  } catch (error) {
    console.error("Photo fetch error:", error);
    return null;
  }
}

async function createPlacePhoto(place, container) {
  const figure = document.createElement("figure");

  figure.style.margin = "16px 0";
  figure.style.borderRadius = "8px";
  figure.style.overflow = "hidden";

  const loading = document.createElement("p");
  loading.className = "note";
  loading.textContent = "写真を取得しています…";

  figure.appendChild(loading);
  container.appendChild(figure);

  const photo = await fetchPlacePhoto(place);

  if (!figure.isConnected) return;

  figure.replaceChildren();

  if (!photo) {
    figure.remove();
    return;
  }

  const image = document.createElement("img");

  image.src = photo.src;
  image.alt = photo.title;
  image.loading = "lazy";
  image.style.width = "100%";
  image.style.aspectRatio = "16 / 10";
  image.style.objectFit = "cover";
  image.style.display = "block";

  image.addEventListener("error", () => {
    figure.remove();
  });

  const caption = document.createElement("figcaption");

  caption.style.fontSize = "10px";
  caption.style.padding = "8px";
  caption.style.textAlign = "right";

  const credit = document.createElement("a");

  credit.href = photo.source;
  credit.target = "_blank";
  credit.rel = "noopener noreferrer";
  credit.textContent = "Wikipedia — 画像出典";
  credit.style.color = "#84704d";

  caption.appendChild(credit);

  figure.appendChild(image);
  figure.appendChild(caption);
}
