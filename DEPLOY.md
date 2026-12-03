# Guruart Studio: live link and backend

This folder is now a backend project. It stores bookings in `bookings.json` and provides a unique client link for each booking.

## Run on your computer

1. Install Node.js 18 or newer.
2. Set an owner password and start the project:

   **Windows PowerShell**
   ```powershell
   $env:ADMIN_PASSWORD='choose-a-strong-password'
   node server.js
   ```
3. Open `http://localhost:3000`.
4. Enter the same password when the website asks for Owner login.

## Publish a client link

Deploy the complete folder to a Node.js host, such as Render, Railway, or a cPanel Node.js application. In that host set:

- Build command: none
- Start command: `node server.js`
- Environment variable: `ADMIN_PASSWORD` = a strong private password

The host gives you a public address such as `https://guruart-bookings.example.com`.

After creating a booking, press **Share** in the booking register and copy the generated private client link. Send only that link to the particular client. It shows that client's booking, not the whole register.

Do not share the main website link with clients: it is the owner/admin screen.

## Important

`bookings.json` is a simple file database. For long-term business use on a host whose disk is not persistent, move to a managed database (such as PostgreSQL) before relying on it for all business records.
