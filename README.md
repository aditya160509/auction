# IPL Auction Master 2026

A professional-grade, real-time auction interface for player bidding and team management.

## Features

- **Live Auction Arena**: Real-time bidding with standard IPL increments.
- **Team Management**: Track budgets, player counts, and standings.
- **Budget Control**: Automatic budget deduction upon player assignment.
- **Premium UI**: Dark mode, glassmorphism, and smooth animations using Framer Motion.
- **Randomized Order**: Players are auctioned in a randomized sequence.
- **Manual Control**: User-driven "End Bid" and "Assign Team" workflow.

## Tech Stack

- **Framework**: React 18 + TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **VFX**: Canvas Confetti

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Data Structure

- `src/data/players.json`: Master list of players with base prices reset to ₹25L.
- `src/data/teams.json`: Team configurations and initial budgets (₹100 Cr).
