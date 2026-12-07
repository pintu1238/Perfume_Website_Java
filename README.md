# ORVIANE

A local clone of the ORVIANE fragrance shop. The storefront is Next.js. The API is Java Spring Boot. Accounts use a name, email, and password.

## Run

Start the API from `backend` (Java 17):

```bat
cd backend
java -jar target\orviane-backend-1.0.0.jar
```

The API listens on http://localhost:8080 and stores data in `backend/data`.

Start the shop from `frontend` (Node 18+):

```bat
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

If you change the Java code, rebuild with the Maven binary in `.tools`:

```bat
.tools\apache-maven-3.9.9\bin\mvn.cmd -f backend\pom.xml -DskipTests package
```

## What you can do

- Browse the home page, collections, search, and product pages
- Add bottles to the cart, choose a size and a 1 / 2 / 3 bottle bundle, and check out
- Create an account, sign in, and see past orders
- Read shipping, returns, FAQ, and the house story
- Join the mailing list
