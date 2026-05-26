//---movies---
export function renderMovies(grid, movies = []) {
  if (!grid) return; //Check if grid elements exists guard

  const chart = grid.querySelector("#genreChart");

  grid.innerHTML = "";

  movies.forEach((movie, index) => { //Iterate through movies and create a card for each movie
    const div = document.createElement("div");
    div.className = "movie-card";
    div.dataset.id = movie.id;

    div.setAttribute(
      "aria-label",
      movie.title ? `Open ${movie.title} details` : "Open movie details" //Add ARIA label for accessibility
    );

    //Generate poster or fallback text cover if poster is not available
    div.innerHTML = `
      ${
        movie.poster
          ? `<img src="${movie.poster}" alt="${movie.title ? `Poster of ${movie.title}` : "Movie poster"}" class="movie-poster">`
          : `
            <div class="text-cover">
              <h4>${movie.title}</h4>
              <p>${movie.releaseDate || "No year"}</p>
            </div>
          `
      }

      <div class="movie-info">
        <div class="movie-title">${movie.title}</div>
      </div>
    `;

    grid.appendChild(div);

    //insert chart AFTER 3 movies
    if (index === 2 && chart) {
      grid.appendChild(chart);
    }
  });
}

//---books---
export function renderBooks(container, books = []) {
  if (!container) return; //Check if container elements exists guard

  container.innerHTML = "";

  //Iterate through books and create a card for each book
  books.forEach(book => {
    const div = document.createElement("div");
    div.className = "book-card";
    div.dataset.id = book.id;

    div.setAttribute(
      "aria-label",
      book.title ? `Open ${book.title} details` : "Open book details" //Add ARIA label for accessibility
    );

    //Generate cover image or fallback text cover if image is not available
    div.innerHTML = `
      ${
        book.cover
          ? `<img src="${book.cover}" alt="${book.title ? `Cover of ${book.title}` : "Book cover"}" class="book-cover">`
          : ""
      }

      <div class="text-cover">
        <h4>${book.title}</h4>
        <p>${book.author}</p>
      </div>
    `;

    container.appendChild(div);
  });
}

//---related movies---
export function renderRelatedMovies(grid, movies = []) {
  const loader = document.getElementById("moviesLoading");
  const empty = document.getElementById("noMovies");

  // hide loader first
  if (loader) loader.style.display = "none";
  if (!grid) return; //Check if grid elements exists guard

  const list = movies.slice(0, 12); //Limit to 12 movies for related section. Can be adjusted as needed (Change array slice in UI).

  if (!list.length) { //If no related movies found, clear grid and show no movies found.
    grid.innerHTML = "";
    if (empty) empty.style.display = "block";
    return;
  }

  if (empty) empty.style.display = "none"; //Hide no movies found message if there are related movies found.

  //Iterate through related movies and create a card for each movie. Generate poster or fallback text cover if poster is not available.
  grid.innerHTML = list.map(movie => `
    <div class="movie-card" data-id="${movie.id}"
      aria-label="Open ${movie.title} details">
      
      ${
        movie.poster
          ? `<img src="${movie.poster}" alt="Poster of ${movie.title}" class="movie-poster">`
          : `
            <div class="text-cover">
              <h4>${movie.title}</h4>
              <p>${movie.releaseDate || "No year"}</p>
            </div>
          `
      }

      <div class="movie-info">
        <div class="movie-title">${movie.title}</div>
      </div>

    </div>
  `).join("");
}

//---related books---
export function renderRelatedBooks(grid, books = []) {
  const loader = document.getElementById("booksLoading");
  const empty = document.getElementById("noBooks");

  if (loader) loader.style.display = "none";
  if (!grid) return; //Check if grid elements exists guard

  const list = books.slice(0, 12); //Limit to 12 books for related section. Can be adjusted as needed (Change array slice in UI).

  if (!list.length) { //If no related books found, clear grid and show no books found.
    grid.innerHTML = "";
    if (empty) empty.style.display = "block";
    return;
  }

  if (empty) empty.style.display = "none"; //Hide no books found message if there is related books to show.

  //Iterate through related books and create a card for each book. Generate cover image or fallback text cover if image is not available.
  grid.innerHTML = list.map(book => `
    <div class="book-card" data-id="${book.id}"
      aria-label="Open ${book.title} details">
      
      ${
        book.cover
          ? `<img class="book-cover" src="${book.cover}" alt="Cover of ${book.title}">`
          : `<div class="no-cover">${book.title}</div>`
      }

      <div class="book-info">
        <div class="book-title">${book.title}</div>
        <div class="book-author">${book.author}</div>
      </div>

    </div>
  `).join("");
}


//---book cover---
export function renderBookCover(book, authorText = "Unknown author") {
  const container = document.getElementById("bookCover");
  if (!container) return; //Check if container elements exists guard

  //Generate cover image or fallback text cover if image is not available. Use book title and author for fallback text cover.
  if (book.cover) {
    container.innerHTML = `
      <img 
        src="${book.cover}" 
        class="book-cover"
        alt="Cover of ${book.title}"
      >
    `;
  } else {
    container.innerHTML = `
      <div class="text-cover">
        <h2>${book.title}</h2>
        <p>${authorText}</p>
      </div>
    `;
  }
}

//---chart---
export function renderChart(container, chartUrl) {
  if (!container) return; //Check if container elements exists guard

  // always show loading first
  container.innerHTML = `
    <div class="chart-loading">
      <div class="spinner"></div>
    </div>
  `;

  if (!chartUrl) return; //Guard against missing chart URL. 

  const img = new Image(); //Create new image element to load chart from URL. Chart gets loaded as an image.
  img.src = chartUrl;
  img.className = "chart-image";
  img.alt = "Data visualization chart";

  img.onload = () => {
    container.innerHTML = "";
    container.appendChild(img);
  };

  //Show error message if chart fails to load. 
  img.onerror = () => {
    container.innerHTML = `<p style="opacity:0.6;">Chart failed to load</p>`;
  };
}