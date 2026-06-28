# Employee App (React + Vite)

A small React app that displays employees (ID, Name, Salary, Dept) in a grid,
with an Add popup and Delete button. Built to bind to a .NET Web API.

## Run locally

1. Make sure Node.js (v18+) is installed.
2. Open a terminal in this folder and install dependencies:

   ```
   npm install
   ```

3. Start the dev server:

   ```
   npm run dev
   ```

4. Open the URL shown in the terminal (usually http://localhost:5173).

## Connect to your .NET Web API

Open `src/App.jsx` and update this line near the top:

```js
const API_BASE_URL = 'https://localhost:5001/api/employees';
```

Set it to your actual API URL.

### Expected API contract

| Method | URL                        | Body                              | Response                          |
|--------|----------------------------|-----------------------------------|------------------------------------|
| GET    | /api/employees             | -                                  | `[{ id, name, salary, dept }, ...]`|
| POST   | /api/employees             | `{ name, salary, dept }`          | created record incl. `id`          |
| DELETE | /api/employees/{id}        | -                                  | 200/204                             |

### CORS (important)

If your .NET API runs on a different port than the React dev server (5173),
enable CORS in `Program.cs`:

```csharp
builder.Services.AddCors(o => o.AddPolicy("AllowReact", p =>
    p.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod()));

// after var app = builder.Build();
app.UseCors("AllowReact");
```

## Notes

- If the API is unreachable, the app falls back to sample data so the UI still
  works while you build out the backend — once the API is live, it binds
  automatically with no extra code changes.
- Styling uses Tailwind CSS (already configured).
