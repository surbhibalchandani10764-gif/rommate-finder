# Roommate Finder

Roommate Finder is a web application for students and users who want to find roommates, PG/flats, mess services, and emergency contacts in one place. The project includes HTML, CSS, JavaScript, an Express.js backend, image uploads, authentication-related routes, and MongoDB database storage.

## Features

- User login and registration pages
- Roommate preference/profile form
- Roommate filtering page
- PG and flat listing pages
- Mess listing and update pages
- Broker/property pages
- Emergency contacts page
- Image upload support through the backend
- MongoDB database integration

## Tech Stack

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- MongoDB with Mongoose
- Multer for file uploads

## Project Structure

```text
rommate-finder/
|-- server.js
|-- package.json
|-- frontpage.html
|-- login.html
|-- register.html
|-- indexx.html
|-- style.css
|-- uploads/
`-- other HTML, CSS, and JS files
```

## How to Run Locally

1. Install Node.js on your computer.
2. Clone the repository:

```bash
git clone https://github.com/surbhibalchandani10764-gif/rommate-finder.git
```

3. Open the project folder:

```bash
cd rommate-finder
```

4. Install dependencies:

```bash
npm install
```

5. Start the server:

```bash
npm start
```

6. Open the project in the browser:

```text
http://localhost:3019/frontpage.html
```

## Database Setup

For local development, the project can connect to MongoDB running on the computer:

```text
mongodb://localhost:27017/
```

## Deployment Notes

GitHub Pages can host only static frontend files such as HTML, CSS, and browser JavaScript. This project also has a Node.js backend, file uploads, and MongoDB, so the full project should be deployed on a backend hosting platform such as Render, Railway, or similar services.

Recommended deployment setup:

- GitHub for source code
- Render or Railway for the Node.js backend

## GitHub Repository

```text
https://github.com/surbhibalchandani10764-gif/rommate-finder
```
