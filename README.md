
# USTP CI/CD Tetris

A browser-based Tetris game developed as part of the Practical DevOps course at USTP.

## Live Application

Play the game here:

[USTP CI/CD Tetris – GitHub Pages](https://thebigdilla.github.io/ustp-cicd-ws2026/)

## Workflow Status

| Workflow | Status |
|---|---|
| Build and Test | ![Build and Test](https://github.com/TheBigDilla/ustp-cicd-ws2026/actions/workflows/build.yml/badge.svg?branch=main&event=push) |
| Publish to GitHub Pages | ![Publish](https://github.com/TheBigDilla/ustp-cicd-ws2026/actions/workflows/publish.yml/badge.svg) |
| Create Release | ![Release](https://github.com/TheBigDilla/ustp-cicd-ws2026/actions/workflows/release.yml/badge.svg) |

The Build and Test badge only displays results from push-triggered workflow runs on the main branch.

## Project Structure

The application is located in the `typescript-tetris-game-1.0.0` directory.

Technologies:
- TypeScript
- Vite
- Vitest
- GitHub Actions
- GitHub Pages

## Development Setup

### Prerequisites

- Node.js (version 22 or later)
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/TheBigDilla/ustp-cicd-ws2026.git
cd ustp-cicd-ws2026
```

### 2. Navigate to the application directory

```bash
cd typescript-tetris-game-1.0.0
```

### 3. Install dependencies

```bash
npm ci
```

### 4. Start the development server

```bash
npm run dev
```

Vite starts a local development server. Open the URL displayed in the terminal, usually:

http://localhost:5173/

## Build

To create a production build, run:

```bash
npm run build
```

The generated application is stored in the `dist/` directory.

## Testing

Run the unit tests locally:

```bash
npm test
```

To generate test results in JUnit format, use:

```bash
npm run test:ci
```

The test results are written to:

```text
test-results/junit.xml
```

## Release

Releases are automatically created when a version tag matching the following format is pushed:

```text
vX.X.X
```

Example:

```bash
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

The release includes the production build artifact and automatically generated release notes.
