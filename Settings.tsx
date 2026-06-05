@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 220 47% 6%;
    --foreground: 210 40% 97%;

    --card: 220 40% 9%;
    --card-foreground: 210 40% 97%;

    --popover: 220 40% 9%;
    --popover-foreground: 210 40% 97%;

    --primary: 192 91% 45%;
    --primary-foreground: 220 47% 6%;

    --secondary: 220 35% 13%;
    --secondary-foreground: 210 40% 80%;

    --muted: 220 35% 13%;
    --muted-foreground: 215 20% 50%;

    --accent: 192 91% 45%;
    --accent-foreground: 220 47% 6%;

    --destructive: 0 72% 51%;
    --destructive-foreground: 210 40% 98%;

    --border: 217 32% 14%;
    --input: 217 32% 14%;
    --ring: 192 91% 45%;

    --radius: 0.75rem;

    --sidebar-background: 220 45% 7%;
    --sidebar-foreground: 210 40% 75%;
    --sidebar-primary: 192 91% 45%;
    --sidebar-primary-foreground: 220 47% 6%;
    --sidebar-accent: 220 35% 13%;
    --sidebar-accent-foreground: 210 40% 80%;
    --sidebar-border: 217 32% 14%;
    --sidebar-ring: 192 91% 45%;
  }

  .light {
    --background: 0 0% 98%;
    --foreground: 220 47% 8%;
    --card: 0 0% 100%;
    --card-foreground: 220 47% 8%;
    --primary: 192 91% 38%;
    --primary-foreground: 0 0% 100%;
    --secondary: 220 14% 94%;
    --secondary-foreground: 220 47% 8%;
    --muted: 220 14% 94%;
    --muted-foreground: 220 15% 45%;
    --border: 220 14% 88%;
    --input: 220 14% 88%;
  }
}

@layer base {
  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-foreground;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  ::selection {
    background-color: rgba(6, 182, 212, 0.25);
    color: white;
  }
}

@layer utilities {
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }

  .glow-cyan {
    box-shadow: 0 0 20px rgba(6, 182, 212, 0.15);
  }
}
