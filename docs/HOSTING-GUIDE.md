# Put the Student Management System online (free): the complete beginner's guide

This guide takes you from "it works on my computer" to "anyone can open it at a web address".
It uses three free services and explains every step, what you should see after it, and what to do if
something goes wrong. You do not need to know anything about servers.

Free plans were checked in December 2026. They change, so glance at each provider's pricing page
before you depend on them.

**Contents**

1. [The big picture](#1-the-big-picture)
2. [What you need before you start](#2-what-you-need-before-you-start)
3. [Your cheat sheet (fill this in as you go)](#3-your-cheat-sheet-fill-this-in-as-you-go)
4. [Step 1: Get the project ready on your computer](#step-1-get-the-project-ready-on-your-computer)
5. [Step 2: Put the project on GitHub](#step-2-put-the-project-on-github)
6. [Step 3: Get your database connection string (Neon)](#step-3-get-your-database-connection-string-neon)
7. [Step 4: Put the API online (Render)](#step-4-put-the-api-online-render)
8. [Step 5: Put the website online (Vercel)](#step-5-put-the-website-online-vercel)
9. [Step 6: Connect the website to the API](#step-6-connect-the-website-to-the-api)
10. [Step 7: Test everything](#step-7-test-everything)
11. [After launch: updates, backups, daily use](#after-launch-updates-backups-daily-use)
12. [What "free" really means](#what-free-really-means)
13. [Problems and fixes](#problems-and-fixes)
14. [Questions people ask](#questions-people-ask)

---

## 1. The big picture

Your app is made of three pieces. Each one needs its own home on the internet:

```mermaid
flowchart LR
    U[A person's browser] -->|opens the website| V[Vercel<br/>the website files]
    V -.->|the website asks for data| R[Render<br/>the API: the app's brain]
    R -->|reads and saves| N[Neon<br/>the database]
```

| Piece | What it does | Where it lives (free) |
| --- | --- | --- |
| **Website** (frontend) | The screens people see and click | **Vercel** |
| **API** (backend) | Checks logins, applies the rules, talks to the database | **Render** |
| **Database** | Stores users, classes, marks, everything | **Neon** (you already created this) |

**Why not only Vercel or only GitHub?** Vercel and GitHub Pages can only show a website made of ready-made
files. Your API is a program that has to keep running, and it needs a database. So they cannot run it.
GitHub still has a job: it stores your code, and Render and Vercel read it from there.

**Words you will see**

| Word | Meaning |
| --- | --- |
| Deploy | Put your app online |
| Repository (repo) | Your project's folder stored on GitHub |
| Environment variable | A setting you type into a hosting dashboard, such as a password. Keeps secrets out of your code |
| CORS | The API's list of websites allowed to talk to it. If the list is wrong, the website cannot log in |
| Cold start | The slow first visit after the free API has been sleeping |

---

## 2. What you need before you start

- [ ] A **GitHub** account: <https://github.com>
- [ ] A **Render** account: <https://render.com> (sign up with GitHub, it is easiest)
- [ ] A **Vercel** account: <https://vercel.com> (sign up with GitHub too)
- [ ] Your **Neon** project (already created). Your Neon account: <https://neon.com>
- [ ] **Git** installed. Check in Terminal: `git --version`
- [ ] The project working on your computer (you can log in at `http://localhost:5173`)
- [ ] The deployment files from the `deployment-files` bundle: `Dockerfile`, `.dockerignore`, `render.yaml`, `frontend/vercel.json`, `frontend/public/_redirects`, `.github/workflows/ci.yml`

Some providers ask for a credit card at sign-up even for free plans. Read each sign-up page.

**Two rules for the whole guide**

1. **Never paste a password or connection string into a chat, an email, or a file you commit.**
   Paste secrets only into the provider's dashboard.
2. Copy and paste values exactly. A missing character is the most common cause of problems.

---

## 3. Your cheat sheet (fill this in as you go)

Copy this into a notes app. You will need these values in later steps.

| # | Value | Where it comes from | Your value |
| --- | --- | --- | --- |
| A | **Connection string** (for the app) | Step 3 | *(secret, keep private)* |
| B | **Admin password** you choose | You decide in Step 4 | *(secret, keep private)* |
| C | **API address** | Render shows it after Step 4, like `https://student-management-api.onrender.com` | |
| D | **Website address** | Vercel shows it after Step 5, like `https://student-management.vercel.app` | |

The JWT key (the secret that signs logins) is created for you by Render. You never type it.

---

## Step 1: Get the project ready on your computer

### 1.1 Add the deployment files

Put the files in the right places inside your project folder:

```
Student Management System/
├── Dockerfile                 <- new
├── .dockerignore              <- new
├── render.yaml                <- new
├── .github/workflows/ci.yml   <- new (builds everything on GitHub)
├── docs/                      <- new (this guide and DEPLOYMENT.md)
├── StudentManagement.Web/ ... (existing)
└── frontend/
    ├── vercel.json            <- new
    └── public/
        └── _redirects         <- new
```

If your project already has a `frontend/vercel.json` or `.dockerignore`, keep one copy of each.

### 1.2 Update the lock file

In Terminal:

```bash
cd "/Users/biratsapkota/RiderProjects/Student Management System/frontend"
npm install
```

This refreshes `package-lock.json`. Vercel needs it to match `package.json`.

### 1.3 Check that it builds

```bash
npm run build
```

You should see something like `built in 3s`, with no red errors. If it fails, fix that first. Hosting cannot fix a build that fails locally.

Then check the API builds:

```bash
cd ..
dotnet build
```

You should see `Build succeeded`.

### 1.4 Check your secrets are not going to GitHub

Your root `.gitignore` already ignores `.env` and `.env.*`. Check:

```bash
cd "/Users/biratsapkota/RiderProjects/Student Management System"
git check-ignore -v .env .env.local
```

If both lines print a rule, you are safe. Nothing is printed for a file that is **not** ignored. In that case add `.env` and `.env.local` to `.gitignore`.

---

## Step 2: Put the project on GitHub

1. Go to <https://github.com/new>.
2. Name the repository, for example `student-management-system`.
3. Choose **Public** or **Private**. Render and Vercel can both read private repositories after you allow them access. Private is safer for school projects.
4. **Do not** tick "Add a README" or ".gitignore" (your project already has them).
5. Click **Create repository**.

GitHub then shows a page with commands. In Terminal, from your project folder, run these (replace `YOUR-NAME`):

```bash
cd "/Users/biratsapkota/RiderProjects/Student Management System"
git init
git add .
git commit -m "First version"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/student-management-system.git
git push -u origin main
```

If the folder already is a git repository, skip `git init`.

**Check:** reload the GitHub page. You should see your folders (`StudentManagement.Web`, `frontend`, `Dockerfile`, `render.yaml`).
Open `.env` in the file list: it must **not** be there.

**Then open the Actions tab** of your repository. A run called **CI** starts by itself and builds the API and the website
on Linux, the same kind of machine Render and Vercel use. Wait for green ticks before you continue. A red cross
means the same build would fail when you deploy, so fix that first. Click the run to read the error.

---

## Step 3: Get your database connection string (Neon)

The API needs the database's address and password. Neon gives them in one long line. The API wants them in a
different format, so you convert it.

### 3.1 Copy it from Neon

1. Open <https://console.neon.tech> and open your project.
2. Choose the **production** branch (the branch selector is near the top).
3. Click **Connect**.
4. Find the **Connection pooling** switch and turn it **off**. You want the *direct* connection. (The pooled address can cause trouble with the database setup that runs when the API starts.)
5. Copy the connection string. It looks like this (fake values):

   ```
   postgresql://app_user:abc123XYZ@ep-cool-sun-123456.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```

### 3.2 Convert it

Fill in this template using the four parts of your string:

```
Host=<HOST>;Port=5432;Database=<DATABASE>;Username=<USER>;Password=<PASSWORD>;SSL Mode=Require;Timeout=30;Command Timeout=60
```

| Part | Where to find it in your string | In the example |
| --- | --- | --- |
| `<USER>` | After `postgresql://`, before the first `:` | `app_user` |
| `<PASSWORD>` | Between that `:` and the `@` | `abc123XYZ` |
| `<HOST>` | After the `@`, up to the next `/` | `ep-cool-sun-123456.eu-central-1.aws.neon.tech` |
| `<DATABASE>` | After that `/`, up to the `?` | `neondb` |

The example becomes:

```
Host=ep-cool-sun-123456.eu-central-1.aws.neon.tech;Port=5432;Database=neondb;Username=app_user;Password=abc123XYZ;SSL Mode=Require;Timeout=30;Command Timeout=60
```

Things to watch:
- If the host contains `-pooler`, remove that word (that is the pooled address you turned off).
- Ignore everything after the `?` in the original (such as `channel_binding`).
- If the password contains `;` or `=` or `%` codes (like `%40`), ask for help before continuing. Those need special handling.
- `Timeout=30` gives Neon time to wake up when it has been idle.

This is **value A** on your cheat sheet. Keep it private.

> If you used `neon deploy`, the connection string is also in `.env.local` in your project. Open that file on your own
> computer to copy from it. Do not share it.

---

## Step 4: Put the API online (Render)

### 4.1 Create it

1. Sign in at <https://dashboard.render.com>.
2. Click **New +**, then **Blueprint**.
3. If asked, allow Render to access your GitHub repository, then choose `student-management-system`.
4. Render reads `render.yaml` and shows one service: **student-management-api**, with the **Free** plan.
5. It asks you for values. Fill them in:

   | Name | What to enter |
   | --- | --- |
   | `ConnectionStrings__DefaultConnection` | Value **A** from Step 3 |
   | `Seed__AdminPassword` | Choose a strong password for the administrator. This is value **B** |
   | `Cors__AllowedOrigins__0` | `https://temporary.example.com` for now. You fix it in Step 6 |
   | `Cors__AllowedOrigins__1` | the same temporary text |

6. Click **Apply** (or **Deploy Blueprint**).

### 4.2 Wait

The first build takes several minutes, because Render builds your app and the free plan is small. Open the service and watch the **Logs** tab.
Success looks like a line saying the application is listening or started, with no red errors.

### 4.3 Check it is alive

At the top of the service page, Render shows its address, for example `https://student-management-api.onrender.com`.
This is **value C**. Open this in your browser:

```
https://YOUR-API-ADDRESS/health
```

You should see the word **Healthy**. That means the API started, reached the database, and created its tables.

First start also creates the administrator named `admin` with your value B as the password.

**If you see something else**, go to [Problems and fixes](#problems-and-fixes).

---

## Step 5: Put the website online (Vercel)

1. Sign in at <https://vercel.com>.
2. Click **Add New...**, then **Project**.
3. Pick your `student-management-system` repository and click **Import**. (Allow GitHub access if asked.)
4. On the settings page, change these:

   | Setting | Value |
   | --- | --- |
   | **Root Directory** | `frontend` (click Edit and choose the folder) |
   | **Framework Preset** | Vite (usually detected automatically) |
   | **Build Command** | `npm run build` |
   | **Output Directory** | `dist` |

5. Open **Environment Variables** and add one:

   | Name | Value |
   | --- | --- |
   | `VITE_API_URL` | Your API address, value **C**. For example `https://student-management-api.onrender.com` |

   No slash at the end. No `/api` at the end.

6. Click **Deploy**. It takes about a minute.

Vercel then shows your website address, for example `https://student-management.vercel.app`. This is **value D**.

> The website remembers `VITE_API_URL` at the moment it is built. If you ever change it, you must redeploy the website.

---

## Step 6: Connect the website to the API

Right now the API does not know your website is allowed to talk to it. Fix that:

1. Go back to Render, open your service, then **Environment**.
2. Change both values to your website address, value **D**:

   | Name | Value |
   | --- | --- |
   | `Cors__AllowedOrigins__0` | `https://student-management.vercel.app` |
   | `Cors__AllowedOrigins__1` | `https://student-management.vercel.app` |

   Rules: start with `https://`, no slash at the end, and it must match your address exactly.
3. Click **Save Changes**. Render restarts the API (a minute or two).

---

## Step 7: Test everything

Use your real website address (value D). Check each line:

- [ ] Open `https://YOUR-API-ADDRESS/health`, wait for **Healthy**. (This wakes the sleeping API first.)
- [ ] Open your website and go to `/login`. You see the login page.
- [ ] Log in as `admin` with value B. You land on the administrator dashboard.
- [ ] Open **Classes**, add a class, refresh the page. It is still there. (This proves the database works.)
- [ ] Refresh while on `/admin/users`. The page loads again instead of showing "404".
- [ ] Open **Users**, add a teacher account.
- [ ] Open the website on your phone. It looks right.

Done. You are online.

Then follow the [first steps in the README](../README.md) to set up classes, subjects and teachers.

---

## After launch: updates, backups, daily use

### Updating the app

Change your code, then:

```bash
git add .
git commit -m "Describe what you changed"
git push
```

By default, both Render and Vercel redeploy by themselves when you push. Check the **Deploys** tab of each
if you want to watch. Database changes are applied when the API starts.

### Backups

A free database is not a backup. Every week, or before big changes, save a copy from your computer
(this needs PostgreSQL tools installed, for example `brew install libpq` on a Mac). Use the direct string from
Step 3.1 in the original `postgresql://` form:

```bash
pg_dump "postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require" > backup-$(date +%F).sql
```

Keep the file somewhere safe (not in the GitHub repository).

### The slow first visit

After 15 minutes without visitors, the free API sleeps, and Neon sleeps after about 5 minutes. The first visit
can take up to a minute, and the first login might fail. Tell your users, or open `/health` first and wait for **Healthy**.
Do not set up a "keep awake" pinger: it uses your free hours.

### Using your own domain (optional)

Buy a domain, then in Vercel open your project, **Settings**, **Domains**, and follow the instructions to add it.
Afterwards change `Cors__AllowedOrigins__0` and `__1` in Render to the new address, and redeploy.

---

## What "free" really means

| Service | Free plan limits you will notice (checked December 2026) |
| --- | --- |
| **Render** web service | Sleeps after 15 minutes idle and takes about a minute to wake. 750 free hours a month. Files saved on its disk disappear on restart (fine, your data is in the database). Small memory and speed |
| **Render** database | **Do not use it.** The free one expires after 30 days and has no backups. You use Neon instead |
| **Neon** | 1 GB of storage, 100 compute-hours a month, no card, no expiry. Sleeps after 5 minutes idle |
| **Vercel** Hobby | Free, but only for **personal, non-commercial** use. Good for a portfolio, learning, or a school pilot. A real organisation running on it should use a plan that allows commercial use |
| **GitHub** | Free for storing code |

**Real student data.** This free setup is good for demos, learning and pilots. If real children's data will be stored,
check your school's data protection rules (for example GDPR) first, and choose hosting you have an agreement with.

**When to upgrade:** if the sleeping becomes a problem, or you reach a limit, move the API to a paid Render plan
(it stays awake) and keep the rest. If you want everything on one small server instead, see `DEPLOYMENT.md`.

---

## Problems and fixes

| What you see | Most likely reason | What to do |
| --- | --- | --- |
| `/health` does not load for a minute | The API is waking up | Wait up to about a minute and refresh |
| Render build fails | Something in the code or Dockerfile | Open the **Logs** on Render, find the first red line, and paste only that line to get help |
| Render logs say a setting is missing | A value from Step 4 is empty | Open **Environment**, fill `ConnectionStrings__DefaultConnection` and `Seed__AdminPassword`, save |
| Logs show a database connection error | Wrong connection string | Re-do Step 3. Check: direct address (no `-pooler`), `SSL Mode=Require`, password correct, **production** branch |
| Login shows "cannot reach the server" | The API is asleep, or `VITE_API_URL` is wrong | Open `/health` and wait. Then check `VITE_API_URL` in Vercel and **redeploy** |
| Browser console shows a CORS error | The CORS values do not match the website address | Redo Step 6. Exact address, `https://`, no slash. Use your main Vercel address, not a preview link |
| Refreshing `/admin/users` shows 404 | `vercel.json` is missing from `frontend` | Add it, commit, push |
| Vercel build fails with a lock-file error | `package-lock.json` is out of date | Run `npm install` in `frontend`, commit, push |
| Admin password is rejected | An admin already existed in the database, so Render's seed password was ignored | Log in with the password that admin already had, or reset it in the database. The seed password only applies when no admin exists |
| Website works on your address but not on preview links | Vercel makes a different address for each preview and the API only allows your main one | Use the main address |
| "Mixed content" errors | `VITE_API_URL` starts with `http://` | Use `https://` and redeploy the website |

**Reading logs:** in Render, open the service and click **Logs**. In Vercel, open the deployment and click **Build Logs**.
When you ask for help, paste the error line only. Never paste passwords or the connection string.

---

## Questions people ask

**Why do I need three services?** Each piece needs a different kind of home: files for the website, a running program for the API, and a database.
These three each offer a free plan for their piece.

**Will it stay free?** Providers change free plans, so check each one now and then. Your code does not depend on them: the same project
can move to another host with a few settings.

**Can lots of students use it at the same time?** Free plans are small. A pilot with a class or two is fine.
For a whole school, expect to need a paid plan.

**Is it safe?** Logins use tokens, passwords are hashed, and only your website's address is allowed by the API. Keep secrets out of GitHub,
use strong passwords, back up the database, and use HTTPS only (both Render and Vercel do this for you).

**Why can't I put everything on GitHub?** GitHub Pages can show a static website for free, but it cannot run your API or hold your database.
A React app also needs extra setup there to survive page refreshes. Vercel does that for you.

**What if I want it all on one machine?** See `DEPLOYMENT.md` (the Docker Compose option).

---

## Quick reference

| Task | Where |
| --- | --- |
| Look at the API's health | `https://YOUR-API-ADDRESS/health` |
| API logs | Render, then your service, then **Logs** |
| Website build logs | Vercel, then **Deployments**, then the latest one |
| Change the API's settings | Render, then your service, then **Environment** |
| Change the website's settings | Vercel, then your project, then **Settings**, then **Environment Variables** (then redeploy) |
| Look inside the database | Neon Console, then **Tables** |
| Update the live app | `git add . && git commit -m "message" && git push` |
