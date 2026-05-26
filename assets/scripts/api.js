//--Movies--
const TMDB_KEY = "9da11ab5827a9a7abde2fe2d99e61e94"; //PASTE YOUR API KEY HERE

export const getPopularMovies = async () => { //Popular movies for index page
  try {
    const response = await fetch( //Sends a GET request for fetching popular movies.
      `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_KEY}`
    );

    if (!response.ok) { //If fetch promise is rejected, throw an error with the response status text.
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json(); //Parse response as JSON if the promise request is successful.

    return (data?.results || []).slice(0, 18); //Return the data as an array of movies with 18 as limit.
  } catch (error) {
    console.error("Error fetching popular movies:", error); //Error logging to console if fetch fails.
    throw error;
  }
};

export const searchMovies = async (q) => { //Search movies by query string
  try {
    const response = await fetch( //Sends a GET request for fetching movies by search query.
      `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(q)}`
    );

    if (!response.ok) { //If fetch promise is rejected, throw an error with the response status text.
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json(); //Parse response as JSON if the promise request is successful.

    return data?.results || [];
  } catch (error) {
    console.error("Error searching movies:", error); //Error logging to console if fetch fails.
    throw error; //Throw error to show error message to user.
  }
};

export const getMovie = async (id) => { //Movie by ID
  try {
    const response = await fetch( //Sends a GET request for fetching a movie by ID.
      `https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_KEY}`
    );

    if (!response.ok) { //If fetch promise is rejected, throw an error with the response status text.
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json(); //Parse response as JSON if the promise request is successful.

    return data; //Return the movie data for displaying.
  } catch (error) {
    console.error("Error fetching movie:", error); //Error logging to console if fetch fails.
    return null; //Prevent crash by returning null.
  }
};

export const getMoviesByBookTitle = async (title) => { //Search movies by book title for related movies section
  if (!title) return []; //If title is empty, return empty array to prevent unnecessary fetch.

  try {
    const response = await fetch( //Sends a GET request for fetching movies by book title.
      `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(title)}`
    );

    if (!response.ok) { //If fetch promise is rejected, throw an error with the response status text.
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json(); //Parse response as JSON if the promise request is successful.

    return (data?.results || []).slice(0, 12); //Return the data as an array of movies with 12 as limit. Adjustable as needed (Change also in UI).
  } catch (error) {
    console.error("Error fetching movies by book title:", error); //Error logging to console if fetch fails.
    return []; //Prevent crash by returning empty array.
  }
};


//--BOOKS----
export const getPopularBooks = async () => { //Popular books for index page
  try {
    const response = await fetch( //Sends a GET request for fetching popular books.
      "https://openlibrary.org/subjects/popular.json?limit=20" //Limit to 20 books to prevent overload.
    );

    if (!response.ok) { //If fetch promise is rejected, throw an error with the response status text if available.
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json(); //Parse response as JSON if the promise request is successful.

    return data?.works || []; //Return the data as an array of books or empty array if no popular subject is found.
  } catch (error) {
    console.error("Error fetching popular books:", error);
    throw error;
  }
};

export const searchBooks = async (q) => { //Search books by query string
  if (!q) return []; //If query is empty, return empty array to prevent unnecessary fetch.

  try {
    const response = await fetch( //Sends a GET request for fetching books by search query.
      `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}`
    );

    if (!response.ok) { //If fetch promise is rejected, throw an error with the response status text.
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json(); //Parse response as JSON if the promise request is successful.

    return data?.docs || []; //Return the data as an array of books or empty array if no results are found.
  } catch (error) {
    console.error("Error searching books:", error);
    throw error; //Throw error to show error message to user.
  }
};

export const getBookDetails = async (id) => { //Get book details by ID for book details page
  if (!id) return null; //If ID is empty, return null to prevent unnecessary fetch.

  try {
    const [workResponse, editionResponse] = await Promise.all([ //Sends parallel GET requests for fetching book details from both work and edition endpoints.
      fetch(`https://openlibrary.org/works/${id}.json`),
      fetch(`https://openlibrary.org/works/${id}/editions.json?limit=1`) 
    ]); //Search both edition and works endpoints as data may be present in either endpoint.

    if (!workResponse.ok) { //If work fetch promise is rejected, throw an error with the response status text.
      throw new Error(`Work request failed with status ${workResponse.status}`);
    }

    if (!editionResponse.ok) { //If edition fetch promise is rejected, throw an error with the response status text.
      throw new Error(`Edition request failed with status ${editionResponse.status}`);
    }

    const work = await workResponse.json(); //Parse work response as JSON if the promise request is successful.
    const editionData = await editionResponse.json(); //Parse edition response as JSON if the promise request is successful.

    return { //Return combined data from both endpoints for displaying book details.
      work,
      edition: editionData?.entries?.[0] || {}
    };
  } catch (error) {
    console.error("Error fetching book details:", error); //Error logging to console if fetch fails.
    return null; //Return null to prevent crash
  }
};

export const getAuthors = async (authorRefs = []) => { //Fetch author names by their references for displaying in book details page
  try {
    const authors = await Promise.all( //Sends parallel GET requests for fetching author details.
      authorRefs.map(async (a) => { //For each author reference, fetch the author details.
        const key = a?.author?.key; 
        if (!key) return "Unknown"; //If author key is missing, return "Unknown" to prevent unnecessary fetch.

        try {
          const response = await fetch( //Sends a GET request for fetching author details by their key.
            `https://openlibrary.org${key}.json`
          );

          if (!response.ok) { //If fetch promise is rejected, throw an error with the response status text.
            throw new Error(`Failed with status ${response.status}`);
          }

          const data = await response.json(); //Parse response as JSON if the promise request is successful.
          return data?.name || "Unknown"; //Return the author name or "Unknown" if name is missing.
        } catch (error) {
          console.error(`Error fetching author (${key}):`, error); //Error logging to console if fetch fails for a specific author.
          return "Unknown"; //Return "Unknown" for this author to prevent crash
        }
      })
    );

    return authors.join(", "); //Join all author names into a single string separated by commas for displaying in book details page.
  } catch (error) {
    console.error("Error resolving authors:", error); //Error logging to console if fetch fails for any author.
    return ""; //Return empty string to prevent crash if all author fetches fail.
  }
};

export const getBooksByMovieTitle = async (title) => {
  if (!title) return []; //If title is empty, return empty array to prevent unnecessary fetch.

  try {
    const data = await searchBooks(`"${title}"`); //Search for books using the movie title as a query. 
    return data.slice(0, 12); //Return the data as an array of books with 12 as limit. Adjustable as needed (Change also in UI).
  } catch (error) {
    console.error("Error fetching books by movie title:", error);
    return []; //Return empty array to prevent crash if fetch fails.
  }
};

//---COVER HELPER-----
export function getBookCoverUrl(coverId) { //Generate book cover URL from cover ID for displaying book covers.
  try {
    if (coverId == null || coverId === "") return null; //If cover ID is null or empty, return null to prevent unnecessary URL generation.

    return `https://covers.openlibrary.org/b/id/${encodeURIComponent(
      String(coverId)
    )}-M.jpg`;
  } catch (error) {
    console.error("Error generating book cover URL:", error); //Error logging to console if URL generation fails.
    return null; //Return null to prevent crash if URL generation fails.
  }
}

export function getMoviePosterUrl(posterPath) { //Generate movie poster URL from poster path for displaying movie posters.
  try {
    if (!posterPath || typeof posterPath !== "string") return null; //If poster path is missing or not a string, return null to prevent unnecessary URL generation.

    const normalizedPath = posterPath.startsWith("/")
      ? posterPath
      : `/${posterPath}`;

    return `https://image.tmdb.org/t/p/w300${normalizedPath}`;
  } catch (error) {
    console.error("Error generating movie poster URL:", error); //Error logging to console if URL generation fails.
    return null; //Return null to prevent crash.
  }
}
//---CHARTS-----
const QUICKCHART_BASE = "https://quickchart.io/chart"; //Base URL for quickchart

export function getChartUrl(chartConfig) { //Generate chart URL from chart configuration for displaying charts.
  if (!chartConfig || typeof chartConfig !== "object") { //If chart configuration is missing or not an object, return null to prevent unnecessary URL generation.
    return null;
  }

  try {
    const encoded = encodeURIComponent(JSON.stringify(chartConfig));
    return `${QUICKCHART_BASE}?c=${encoded}`; //Return the complete URL for the chart by appending the encoded chart configuration as a query parameter to the base URL.
  } catch (error) {
    console.error("Error generating chart URL:", error); //Error logging to console if URL generation fails.
    return null; //Return null to prevent crash if URL generation fails.
  }
}