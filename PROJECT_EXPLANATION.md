# Netflix Clone Project Explanation

## 1. Project Overview

This project is a Netflix-style web application built using HTML, CSS, JavaScript, Node.js, Express.js, Supabase, and the TMDB API.

The application allows users to:

- Create an account
- Log in securely
- Browse movies and TV shows
- View movie/show details
- Play YouTube trailers
- Add titles to My List
- Use a Netflix-style user interface

The main idea of this project is to show how a frontend website can connect with a backend server, cloud database, authentication system, and third-party movie API.

## 2. Technologies Used

### Frontend

- HTML: Used to structure the web pages.
- CSS: Used to design the Netflix-style layout, login popup, movie cards, modals, and responsive UI.
- JavaScript: Used to fetch movie data, handle login/signup, open modals, play trailers, switch navigation tabs, and manage My List.

### Backend

- Node.js: JavaScript runtime used to run the backend server.
- Express.js: Used to create API routes for login and signup.

### Database

- Supabase: Cloud database used to store registered users.

### APIs

- TMDB API: Used to fetch movies, TV shows, posters, details, genres, ratings, and trailer information.
- YouTube Embed: Used to display trailers inside the website.

### Security

- bcryptjs: Used to hash user passwords before storing them in the database.

## 3. How The Project Was Built

The project was built in three main parts:

1. Frontend design
2. Backend authentication
3. API and database integration

### Frontend Design

The frontend was created using HTML, CSS, and JavaScript.

The home page contains:

- Netflix-style navigation bar
- Hero video background
- Movie and TV show sections
- Cards for each movie/show
- Login/signup popup
- Details modal
- Trailer player area

The login page appears first when the user opens the website. If the user is not logged in, the login popup cannot be closed. After successful login or signup, the user can browse the application.

### Backend Server

The backend is created using Node.js and Express.js.

The server provides two main authentication API routes:

```js
POST /api/auth/signup
POST /api/auth/login
```

The frontend sends login and signup data to these routes using JavaScript `fetch()`.

## 4. Login And Signup Working

The login and signup system is one of the main parts of this project. It connects the frontend form, backend server, password hashing, and Supabase database.

### Signup Flow

When a new user creates an account:

1. The user enters first name, last name, email, and password in the signup form.
2. JavaScript collects the form values from the frontend.
3. The frontend sends the data to the backend route:

```js
POST /api/auth/signup
```

4. The backend checks whether name, email, and password are provided.
5. The backend also checks that the password has at least 6 characters.
6. The email is converted to lowercase so duplicate emails are avoided.
7. The password is hashed using bcrypt before saving.

Example:

```js
const passwordHash = bcrypt.hashSync(password, 10);
```

8. The backend stores the user's name, email, and hashed password in the Supabase `users` table.
9. If the signup is successful, the backend sends the user details back to the frontend.
10. The frontend saves the logged-in user in browser local storage.
11. The login popup closes and the user can access the app.

The original password is never stored in the database.

### Login Flow

When an existing user logs in:

1. The user enters email and password in the login form.
2. JavaScript sends the login data to the backend route:

```js
POST /api/auth/login
```

3. The backend checks if email and password are provided.
4. The backend searches Supabase for a user with the entered email.
5. If no user is found, login fails.
6. If the user exists, the backend compares the entered password with the stored password hash.

Example:

```js
const isValid = bcrypt.compareSync(password, user.password_hash);
```

7. If the password matches, login is successful.
8. The backend sends safe user details back to the frontend.
9. The frontend stores the user in local storage.
10. The login popup closes and the user can browse the app.

### What Happens On Wrong Login

If the email does not exist or the password is wrong, the backend sends an error message:

```js
Invalid email or password.
```

The frontend displays this message in the login popup.

### Why Local Storage Is Used

After login, the frontend stores basic user data in browser local storage.

This helps the app remember that the user is logged in even after refreshing the page.

Example:

```js
localStorage.setItem("netflixCloneUser", JSON.stringify(currentUser));
```

When the user logs out, this data is removed:

```js
localStorage.removeItem("netflixCloneUser");
```

### Security In Login And Signup

The project improves login security by:

- Hashing passwords before storing them
- Not storing plain text passwords
- Checking passwords using bcrypt comparison
- Keeping the Supabase secret key only on the backend
- Returning only safe user data to the frontend

The frontend never receives the password hash.

## 5. Database Explanation

The project uses Supabase as a cloud database.

The database contains a `users` table.

The `users` table stores:

- `id`: Unique user ID
- `name`: User's full name
- `email`: User's email address
- `password_hash`: Hashed password
- `created_at`: Account creation time

Example table structure:

```sql
create table public.users (
  id bigint generated by default as identity primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz default now()
);
```

The database does not store the original password. It stores only the hashed password.

## 6. Password Hashing

Password hashing is done using `bcryptjs`.

When a user signs up:

1. The user enters their password.
2. The backend receives the password.
3. The backend hashes the password using bcrypt.
4. The hashed password is stored in Supabase.

Example:

```js
const passwordHash = bcrypt.hashSync(password, 10);
```

The number `10` is the salt round value. It makes the hash stronger by increasing the processing work.

When a user logs in:

1. The user enters email and password.
2. The backend finds the user by email.
3. The backend compares the entered password with the stored hash.

Example:

```js
const isValid = bcrypt.compareSync(password, user.password_hash);
```

If the comparison is true, login is successful. If not, login fails.

This improves security because even if someone sees the database, they cannot see the original password.

## 7. TMDB API Usage

The project uses the TMDB API to display real movie and TV data.

The API provides:

- Movie names
- TV show names
- Posters
- Backdrops
- Ratings
- Release dates
- Genres
- Runtime
- Overview/description
- Trailer video information

Examples of TMDB endpoints used:

```js
/movie/popular
/movie/top_rated
/tv/popular
/tv/top_rated
/genre/movie/list
/genre/tv/list
/movie/{id}/videos
/tv/{id}/videos
```

The API key is used in the frontend to request movie and TV data.

## 8. How YouTube Trailers Are Available For Movies And TV Shows

The project does not manually add YouTube trailer links for each movie.

Instead, it uses TMDB's video endpoint.

Each movie or TV show has an ID from TMDB. When the user clicks `Play`, the project sends a request like:

```js
https://api.themoviedb.org/3/movie/{movie_id}/videos?api_key=API_KEY
```

For TV shows, it sends:

```js
https://api.themoviedb.org/3/tv/{tv_id}/videos?api_key=API_KEY
```

TMDB returns a list of videos related to that movie or show.

The project searches for a video where:

```js
video.site === "YouTube"
```

and where the type is:

```js
"Trailer" or "Teaser"
```

Then the project takes the YouTube video key.

Example YouTube embed URL:

```html
https://www.youtube.com/embed/YOUTUBE_VIDEO_KEY
```

This URL is placed inside an iframe:

```html
<iframe src="https://www.youtube.com/embed/YOUTUBE_VIDEO_KEY"></iframe>
```

That is how trailers are displayed inside the movie details popup.

If no trailer is found, the app shows a message that no YouTube trailer is available for that title.

## 9. My List Feature

The My List feature lets users save movies or TV shows.

When the user clicks `My List`, the selected title is saved in browser local storage.

The saved data includes:

- Movie/TV ID
- Title or show name
- Poster path
- Media type
- Rating
- Release date

This allows the user to open the My List tab and see saved titles again on the same browser.

## 10. Working Flow Of The Application

1. User opens the website.
2. Login popup appears first.
3. User signs up or logs in.
4. Backend verifies credentials using Supabase and bcrypt.
5. After login, the frontend loads movie and TV data from TMDB API.
6. User can browse Home, Movies, TV Shows, and My List.
7. User clicks a movie/show card to view details.
8. User clicks Play.
9. App fetches YouTube trailer data from TMDB.
10. Trailer plays inside the details popup.

## 11. Outcomes

The completed project includes:

- Cloud-based login and signup
- Secure password hashing
- Supabase database integration
- Movie and TV browsing
- Dynamic API data
- YouTube trailer playback
- My List feature
- Netflix-style UI

## 12. Conclusion

This project demonstrates a complete full-stack web application workflow. It connects frontend design, backend APIs, cloud database storage, authentication, and third-party API integration.

It helped in understanding:

- How frontend and backend communicate
- How authentication works
- How passwords are stored securely
- How to use cloud databases
- How to fetch and display API data
- How to embed YouTube trailers dynamically

## 13. Future Scope

Future improvements can include:

- Deploying the project online
- Adding search functionality
- Adding multiple user profiles
- Saving My List in Supabase instead of local storage
- Adding admin panel
- Adding subscription plans
- Improving trailer availability
- Adding watch history
- Adding recommendation system
