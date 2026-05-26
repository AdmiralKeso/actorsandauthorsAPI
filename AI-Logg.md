# Project Structure

## Chat gpt
Prompt: Can you give me a project structure where a bootstrapped html and css acts as the client and javascript script with backend that will initiate communication with two API:s.

Gave me a way to scaled version. Ask if he can scale it down and only give me the necessary files for a small project.

Final Project structure:

Scripts
    * api.js - For routing to the api and get response back if succesfull.
    * app.js - Main script for integrating API objects to html pages.
    * ui.js - Creates ui elements for html pages if necessary.

Created the 3 files and put them into the scripts folder. Also created and rooted 3 empty html documents, index, movie and book html and css for styling.

# Project iteration

## Github Copilot
Prompt: I want to create a movies and books database. Can you edit all the necessary files and dont create new ones. I want three html pages. One index that takes you to the main page that consists of a search bar and movies and a switch that switches between movies to books. I want to use the tmdb api and openlibrary api.
* api.js - For routing to the api and get response back if succesfull.
* app.js - Main script for integrating API objects to html pages.
* ui.js - Creates ui elements for html pages if necessary.

App.js got three if statements.
* isBookpage
* isMoviespage
* isIndexpage

Edit all necessary files. All pages created and books and movies got a nice yellow and black theme that I will use. Movie search works but books dont work. I need to create an account and generate a api key.

Ai writed all the code all over the place. Api fetches where in Ui and app.js contained ui elements. Had to be very explicit to agent to structure code according to files.

Account created and api key generated. Pasted key into tmdb key put still doesnt work. Getting error it cant find endpoints.

## Chat gpt
Prompt: can you make this with fetch and async await with a try and catch for error handling.

generated a fetch method for fetching data from api and produces a promise object. Promise gets catched in a try and catch error handler for status messages using the fetch built in status method.

export const getMovie = async (id) => {
  try {
    Fetch
    If response is not ok. throw status error.
    If response is ok return fetch data;
  } catch (error) {
    console.error("Error fetching movie:", error);
    return null;
  }
};

## Github Copilot
Prompt: It cant find the endpoints. Can you use only these endpoints for the book api? 
https://openlibrary.org/swagger/docs#/.

Using endpoints necessary for my project from the link. The problem was olid with () instead of openlibrarys {}. Trying now and works. There also was a minor issue with /authors/{olid}/works. It should be /authors/{olid}/works.json. Openlibrary serves data in different formats and the .json makes it to explicitly serve it as a json format.

Testing with live server and it works!

## Chat gpt 
Prompt: There is alot of code about the information that will be displayed on the moviepage. is this better to have as a model?

separating things into a model is a much cleaner structure. It makes movie details into a defined structure for reusing across all file paths.

Added moviesModel for defining movie info (id, author, information, genre etc). It keeps a structure to call upon rather then to have to call it again. Keeps the code more clean. Ai defined information for the various subjects but also information that wasnt going to be used. Had to remove some and be more precise as which information was going to be displayed. One of AI:s flaws is that its according to the API it defines info (author, genre etc). You have to tell it to search through the file to get knowledge on which info to include. Otherwise it just guesses.

## Chat gpt
Prompt: Can you do the same with books?

Same rules applied to books. When referring to models it knows which info to copy unlike the prompt before. Its because it can recognize files with the same name/location. This is good because it only searches the files necessary for the operation which saves credits.

## Github Copilot
Prompt: I have an error message class but I want an error message not found on screen for user to see when api link is broken.

Checking how the app currently handles API failures and where errorMessage is shown. There apears to be no function for error handling so AI created one. AI connected error handler in app.js with status message from fetch in api.js and printed it in ui.js.

## Github Copilot
Prompt: Yes good but it isnt showing. When api call is misspelled etc an error should pop up like 404 not found.

Improved the built in error function from fetch. Fetch returns a promise object which get resolved into a response. The response object can return http status code 404 for example. Http failed but fetch still resolved it as successful. Have to manually check for status code using the .ok modifier. It acts as a boolean value where 404 is false and 200 is true for example.

* .status for error message status (For displaying in DOM).
* .ok to check if value ranges from 200-299 (true) and false for everything else (300-500).

# Responsiveness and Userability

## Github Copilot
Prompt: can you check if everything is responsive. I also want aria labels for screen readers. Dont make to many changes.

Checking the layout and accessibility across the main pages and stylesheet. Found that related grid for movies and books are not responsive.

Movie and books have its own grid by id for the various scripts. Add class related-grid and make both books.html and movie.html use the same grid class and style with media queries to be responsive. The grid shrinks related to screen size.

Add aria-labels for screen readers.

## Github copilot
prompt: The movie index page is not responsive. The chart takes up way to much space. Can you make it responsive using grid shrinking.

Changed the chart to be part of the movie-grid. The grid is sorted like this:
[Movie] [Movie] [Movie] [Chart] [Chart]

Agent added the chart to generate after 2 movies in the grid using an if statement load after 2 movies in ui. That means that when the movies have been fetched and placed on the grid the chart gets placed according to desired index in this case it is two.

Then with CSS it ensures it takes up 2 spaces.