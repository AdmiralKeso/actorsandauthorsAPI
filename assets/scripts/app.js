import { //UI imports
  renderMovies,
  renderBooks,
  renderRelatedMovies,
  renderRelatedBooks,
  renderBookCover,
  renderChart
} from "./ui.js";

import { //API imports
  getPopularMovies,
  searchMovies,
  getMoviesByBookTitle,
  getMovie,

  getPopularBooks,
  searchBooks,
  getBooksByMovieTitle,
  getAuthors,
  getBookDetails,

  getChartUrl
} from "./api.js";

import { //Chart imports
  buildChartConfig,
  getMovieGenreStats
} from "./chart.js";

//Models imports
import { mapMovie } from "./models/moviesModel.js";
import { mapBook } from "./models/booksModel.js";

document.addEventListener("DOMContentLoaded", async () => {

  //Load pages on demand to optimize performance and avoid unnecessary API calls and rendering.
  const isIndexPage = !!document.getElementById("moviesGrid");
  const isMoviePage = !!document.getElementById("movieDetailsContainer");
  const isBookPage = !!document.getElementById("bookDetailsContainer");

  //---INDEX PAGE---
  if (isIndexPage) {

    const moviesGrid = document.getElementById("moviesGrid");
    const booksGrid = document.getElementById("booksGrid");

    const searchInput = document.getElementById("searchInput");
    const searchBtn = document.getElementById("searchBtn");
    const modeRadios = document.querySelectorAll('input[name="mode"]');
    const loading = document.getElementById("loading");
    const errorMessage = document.getElementById("errorMessage");
    let chartMode = "popular"; //Track genre chart title. Default set to popular.

    let mode = "movies"; //Mode for tracking books or movies. Default set to movies.
    let currentMovies = []; //Track currently displayed movies for genre chart generation.

    function showError(message) { //Display error message to user when API calls fail
      if (!errorMessage) return;
      errorMessage.textContent = message;
      errorMessage.style.display = "block";
    }

    function hideError() { //Hide error message when API calls is successful
      if (!errorMessage) return;
      errorMessage.style.display = "none";
      errorMessage.textContent = "";
    }

    async function loadMovies() { //Load popular movies from API
      hideError(); //Hide any previous error messages before loading new data
      loading.style.display = "block"; //Show spinner while fetching data

      try {
        const rawMovies = await getPopularMovies(); //Fetch popular movies from API
        const movies = rawMovies.map(mapMovie); //Map raw movie data to structured format for UI rendering
        currentMovies = movies; //Update current movies for genre chart generation
        renderMovies(moviesGrid, movies); //Render movies in the UI using the renderMovies function

      } catch (err) {
        console.error("Movies failed:", err); //Log error to console for debugging if API call fails
        showError("Unable to load movies right now. Please try again later.");
      } finally {
        loading.style.display = "none"; //Hide loading indicator
      }
    }


    async function loadBooks() { //Load popular books from API
      hideError(); //Hide any previous error messages before loading new data
      loading.style.display = "block"; //Show spinner while fetching data

      try {
        const rawBooks = await getPopularBooks(); //Fetch popular books from API
        const currentBooks = rawBooks.map(mapBook); //Map raw book data to structured format for UI rendering

        renderBooks(booksGrid, currentBooks); //Render books in the UI using the renderBooks function

      } catch (err) {
        console.error("Books failed:", err); //Log error to console if API call fails
        showError("Unable to load books right now. Please try again later."); 
      } finally {
        loading.style.display = "none"; //Hide loading indicator
      }
    }

    async function search(q) {
      hideError(); //Hide any previous error messages before loading new data

      try {
        if (mode === "movies") { //If mode is movies
          const rawMovies = await searchMovies(q); //Search movies from API using query and fetch results
          const movies = rawMovies.map(mapMovie); //Map raw movie data to structured format for UI rendering

          if (movies.length === 0) { //If no movies found, show error message and clear movies grid
            showError(`No movies found for "${q}"`);
            moviesGrid.innerHTML = "";
            return; //Exit function early to avoid unnecessary rendering and genre chart generation
          }

          chartMode = "search"; //Update chart mode to search for genre chart title

          currentMovies = movies; //Update current movies for genre chart
          renderMovies(moviesGrid, movies); //Render movies in the UI

          await loadGenreChart(); //Load genre chart after rendering movies

        } else { //If mode is books
          const rawBooks = await searchBooks(q); //Search books from API using query and fetch results
          const books = rawBooks.map(mapBook); //Map raw book data to structured format for UI rendering

          if (books.length === 0) { //If no books found, show error message and clear books grid
            showError(`No books found for "${q}"`);
            booksGrid.innerHTML = "";
            return;
          }

          renderBooks(booksGrid, books); //Render books in the UI using the renderBooks function.
        }
      } catch (err) {
        console.error("Search failed:", err);
        showError(`Search failed: ${err.message || "Please try again later."}`); //Show error message if search API call fails
      }
    }

   async function loadGenreChart() { //Load genre distribution chart for currently displayed movies
      const chartContainer = document.getElementById("genreChart");
      if (!chartContainer) return; //If chart container is missing, exit function early to avoid errors

      chartContainer.style.display = "block"; //Show chart container
        let title;

      if (chartMode === "search") { //Chart title when searched for movies. 
        title = "Popular Genres by Search";
      } else if (chartMode === "popular") { //Chart title when showing popular movies.
        title = "Popular Genres";
      } else { //Fallback
        title = "Popular Genres";
      }

      const stats = getMovieGenreStats(currentMovies); //Get genre distribution stats from currently displayed movies
      const config = buildChartConfig(stats, title); //Build chart configuration using stats + title
      const url = getChartUrl(config); //Generate chart URL from configuration using getChartUrl function

      renderChart(chartContainer, url); //Render chart in UI
    }

    //Load movies and genre chart on page load.
    await loadMovies();
    await loadGenreChart();

    //Eventlisteners
    function updateMode(mode) { //Update mode (movies or books)
      const chart = document.getElementById("genreChart");

      moviesGrid.style.display = mode === "movies" ? "grid" : "none";
      booksGrid.style.display = mode === "books" ? "grid" : "none";

      if (chart) {
        chart.style.display = mode === "movies" ? "block" : "none";
      }
    }

    modeRadios.forEach(r => { //Mode switch event listener for movies/books toggle. 
      r.addEventListener("change", async (e) => {
        mode = e.target.value;
        updateMode(mode);

        //Load data based on selected mode
        if (mode === "movies") {
          chartMode = "default"; //Update chart title to default
          await loadMovies();
        } else {
          await loadBooks();
        }

        await loadGenreChart(); //Generate new genre chart
      });
    });

    searchBtn?.addEventListener("click", () => { //Search button event listener
      const q = searchInput.value.trim();
      if (q) search(q);
    });

    moviesGrid?.addEventListener("click", (e) => { //Movie card click event listener
      const card = e.target.closest(".movie-card");
      if (!card) return;
      window.location.href = `movie.html?id=${card.dataset.id}`;
    });

    booksGrid?.addEventListener("click", (e) => { //Book card click event listener
      const card = e.target.closest(".book-card");
      if (!card) return;
      window.location.href = `book.html?id=${encodeURIComponent(card.dataset.id)}`;
    });
  }

  //---MOVIE DETAILS PAGE---
  if (isMoviePage) {

    const id = new URLSearchParams(location.search).get("id"); //Get movie ID from URL query parameters to fetch movie details.
    if (!id) return; //No id found guard.

    const container = document.getElementById("movieDetailsContainer");
    const loading = document.getElementById("loading");
    const relatedBooksGrid = document.getElementById("relatedBooksGrid");

    relatedBooksGrid?.addEventListener("click", (e) => { //Related book card click event listener on movie details page
      const card = e.target.closest(".book-card");
      if (!card) return; //If click is not on a book card, exit function early to avoid errors
      window.location.href = `book.html?id=${encodeURIComponent(card.dataset.id)}`;
    });

    async function loadMovieDetails() { //Load movie details from API using movie ID

      const rawMovie = await getMovie(id); //Fetch movie details from API using movie ID
      if (!rawMovie) return; //If no movie data returned, exit function early to avoid errors

      const movie = mapMovie(rawMovie); //Map raw movie data to structured format

      //Update UI with movie details
      document.getElementById("movieTitle").textContent = movie.title;
      document.getElementById("releaseDate").textContent = movie.releaseDate;
      document.getElementById("rating").textContent = movie.rating;
      document.getElementById("runtime").textContent = movie.runtime;

      document.getElementById("budget").textContent = movie.budget;
      document.getElementById("revenue").textContent = movie.revenue;

      document.getElementById("genresContainer").textContent =
        movie.genres?.join(", ") || "N/A";

      document.getElementById("overview").textContent = movie.overview;
      document.getElementById("status").textContent = movie.status;
      document.getElementById("language").textContent = movie.language;
      document.getElementById("productionCompanies").textContent = movie.production;
      document.getElementById("popularity").textContent = movie.popularity;

      document.getElementById("moviePoster").src =
        movie.poster || "https://placehold.co/300x450";

      //Show movie details and hide loading spinner after data is loaded and UI is updated
      container.style.display = "block";
      loading.style.display = "none";

      const booksData = await getBooksByMovieTitle(movie.title); //Fetch related books from API using movie title as query. 
      const books = booksData.map(mapBook); //Map raw book data to structured format for UI rendering

      renderRelatedBooks(relatedBooksGrid, books); //Render related books in the UI using the renderRelatedBooks function.
    }

    loadMovieDetails(); //Load movie details when page loads.
  }

  //---BOOK DETAILS PAGE---
  if (isBookPage) {

    const rawId = new URLSearchParams(location.search).get("id"); //Get book ID from URL query parameters to fetch book details. 
    if (!rawId) return; //No id found guard. Prevent errors if ID is missing from URL.

    const id = rawId.split("/").pop(); //Extract the actual book ID from the raw ID. Necessary because some IDs may come in the format "/works/OL12345W" 

    const container = document.getElementById("bookDetailsContainer");
    const loading = document.getElementById("loading");
    const relatedMoviesGrid = document.getElementById("relatedMoviesGrid");

    relatedMoviesGrid?.addEventListener("click", (e) => { //Related movie card event listener
      const card = e.target.closest(".movie-card");
      if (!card) return; //If click is not on a movie card, exit function early to avoid errors
      window.location.href = `movie.html?id=${card.dataset.id}`;
    });

    async function loadBook() { //Load book details from API using book ID

      const data = await getBookDetails(id);
      if (!data || !data.work) return; //If no book data or work data returned, exit function early to avoid errors

      const { work, edition } = data; //Data may contain both work and edition information.  

      const authorText = //Extract author name from edition or work data
        (edition?.authors
          ?.map(a => a.name)
          .filter(Boolean)
          .join(", ")
        ) ||
        (await getAuthors(work.authors || [])) || //If no authors found in edition, try to get authors from work data. If that also fails, use fallback
        "Unknown author";

      const mappedBook = mapBook({ //Map raw book data to structured format for UI rendering
        work,
        edition
      });

      renderBookCover(mappedBook, authorText); //Render book cover in the UI using the renderBookCover function. Pass authorText for displaying author name on cover if available.

      //Update UI with book details
      document.getElementById("bookTitle").textContent = work.title || "";
      document.getElementById("bookAuthor").textContent = authorText;
      document.getElementById("bookYear").textContent =
        mappedBook.year || "N/A";

      document.getElementById("bookPublisher").textContent =
        edition?.publishers?.join(", ") || "N/A";

      document.getElementById("bookLanguage").textContent =
        edition?.languages?.map(l =>
          l.key.replace("/languages/", "")
        ).join(", ") || "N/A";

      document.getElementById("bookPages").textContent =
        edition?.number_of_pages || "N/A";

      container.style.display = "block";
      loading.style.display = "none";

      const query = work?.title?.trim();
      const movies = await getMoviesByBookTitle(query);

      const mappedMovies = movies.map(mapMovie);
      renderRelatedMovies(relatedMoviesGrid, mappedMovies); //Render related movies in the UI using the renderRelatedMovies function. 
    }

    loadBook(); //Load book details when page loads.
  }

});