export function getMovieGenreStats(movies = []) { //Get genre statistics from a list of movies. Returns an object where keys are genre names and values are counts of movies in that genre.
  const stats = {};

  movies.forEach(m => { //For each movie, iterate through its genres and count how many movies belong to each genre.
    (m.genres || []).forEach(g => {
      if (!g) return;

      stats[g] = (stats[g] || 0) + 1;
    });
  });

  return stats; //Return the genre statistics object.
}

export function buildChartConfig(stats, title = "Popular Genres") { //Build a Chart.js configuration object for rendering a bar chart of genre statistics. Takes the stats object and title for the chart.
  return {
    type: "bar",
    data: {
      labels: Object.keys(stats),
      datasets: [ //Create an array of datasets for Chart.js. 
        {
          label: title, //Title
          data: Object.values(stats), //Genre
          backgroundColor: "orange" //Bar color
        }
      ]
    },
    options: {
      plugins: {
        title: {
          display: true,
          text: title
        }
      }
    }
  };
}