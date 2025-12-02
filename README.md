# TexCount Web

A modern, web-based interface for the popular `TeXcount` Perl script. Accurately
count words, characters, and formulae in your LaTeX documents with a real-time,
responsive UI.

## Features

- **Real-time Analysis:** Counts update automatically as you type (debounced).
- **Detailed Breakdown:** Separate counts for main text, headers, captions, and
  math equations (inline & displayed).
- **Flexible Input:** Type directly into the editor or upload `.tex` files.
- **Dual Modes:** Toggle between Word count and Character count.
- **Docker Ready:** Easy deployment with a single container for both frontend
  and backend.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Recharts, Lucide React.
- **Backend:** Node.js, Express.
- **Core Logic:** Perl (`texcount.pl`).

## Getting Started

### Prerequisites

- Node.js (v20+)
- pnpm (recommended) or npm
- Perl (must be installed on the system for local development)

### Local Development

1.  **Install dependencies:**

    ```bash
    pnpm install
    ```

2.  **Start the Backend Server:** This server runs the Perl script and handles
    API requests.

    ```bash
    pnpm run server
    ```

    _Runs on http://localhost:3001_

3.  **Start the Frontend:** In a new terminal window:
    ```bash
    pnpm run dev
    ```
    _Runs on http://localhost:5173 (proxies API requests to the backend)_

### Docker Deployment

The project is set up for easy containerization. The Docker image includes Perl,
the Node.js backend, and the served React frontend.

1.  **Build the image:**

    ```bash
    docker build -t texcount-web .
    ```

2.  **Run the container:**

    ```bash
    docker run -p 3001:3001 -e MAX_POST_SIZE=5mb texcount-web
    ```

3.  **Access the app:** Open [http://localhost:3001](http://localhost:3001) in
    your browser.

## Configuration

- `MAX_POST_SIZE`: Set this environment variable to control the maximum size of
  the LaTeX content sent to the server (default: `1mb`). Useful for large
  documents.

---

_Note: This project relies on the `texcount.pl` script, originally developed by
Einar Andreas Rødland._
