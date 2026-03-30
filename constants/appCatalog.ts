export interface CatalogApp {
  id: string;
  name: string;
  category: "social" | "entertainment" | "games" | "productivity" | "other";
  icon: string;
  color: string;
  defaultLimit: number;
}

export const APP_CATALOG: CatalogApp[] = [
  { id: "instagram", name: "Instagram", category: "social", icon: "instagram", color: "#E1306C", defaultLimit: 60 },
  { id: "tiktok", name: "TikTok", category: "entertainment", icon: "video", color: "#010101", defaultLimit: 45 },
  { id: "youtube", name: "YouTube", category: "entertainment", icon: "youtube", color: "#FF0000", defaultLimit: 60 },
  { id: "twitter", name: "X / Twitter", category: "social", icon: "twitter", color: "#1DA1F2", defaultLimit: 30 },
  { id: "snapchat", name: "Snapchat", category: "social", icon: "camera", color: "#FFFC00", defaultLimit: 30 },
  { id: "reddit", name: "Reddit", category: "social", icon: "message-circle", color: "#FF4500", defaultLimit: 30 },
  { id: "facebook", name: "Facebook", category: "social", icon: "facebook", color: "#1877F2", defaultLimit: 45 },
  { id: "whatsapp", name: "WhatsApp", category: "social", icon: "phone", color: "#25D366", defaultLimit: 60 },
  { id: "telegram", name: "Telegram", category: "social", icon: "send", color: "#0088CC", defaultLimit: 45 },
  { id: "discord", name: "Discord", category: "social", icon: "headphones", color: "#5865F2", defaultLimit: 45 },
  { id: "messenger", name: "Messenger", category: "social", icon: "message-circle", color: "#0084FF", defaultLimit: 30 },
  { id: "threads", name: "Threads", category: "social", icon: "at-sign", color: "#000000", defaultLimit: 30 },
  { id: "pinterest", name: "Pinterest", category: "social", icon: "image", color: "#E60023", defaultLimit: 30 },
  { id: "linkedin", name: "LinkedIn", category: "social", icon: "linkedin", color: "#0A66C2", defaultLimit: 30 },
  { id: "bereal", name: "BeReal", category: "social", icon: "aperture", color: "#000000", defaultLimit: 15 },

  { id: "netflix", name: "Netflix", category: "entertainment", icon: "tv", color: "#E50914", defaultLimit: 90 },
  { id: "spotify", name: "Spotify", category: "entertainment", icon: "music", color: "#1DB954", defaultLimit: 120 },
  { id: "twitch", name: "Twitch", category: "entertainment", icon: "tv", color: "#9146FF", defaultLimit: 60 },
  { id: "disney-plus", name: "Disney+", category: "entertainment", icon: "film", color: "#113CCF", defaultLimit: 90 },
  { id: "hulu", name: "Hulu", category: "entertainment", icon: "play-circle", color: "#1CE783", defaultLimit: 90 },
  { id: "hbo-max", name: "Max", category: "entertainment", icon: "film", color: "#002BE7", defaultLimit: 90 },
  { id: "prime-video", name: "Prime Video", category: "entertainment", icon: "play-circle", color: "#00A8E1", defaultLimit: 90 },
  { id: "apple-music", name: "Apple Music", category: "entertainment", icon: "music", color: "#FC3C44", defaultLimit: 120 },
  { id: "soundcloud", name: "SoundCloud", category: "entertainment", icon: "cloud", color: "#FF5500", defaultLimit: 60 },
  { id: "crunchyroll", name: "Crunchyroll", category: "entertainment", icon: "play-circle", color: "#F47521", defaultLimit: 60 },
  { id: "podcasts", name: "Podcasts", category: "entertainment", icon: "radio", color: "#8E4EC6", defaultLimit: 60 },

  { id: "games", name: "Mobile Games", category: "games", icon: "cpu", color: "#7C3AED", defaultLimit: 45 },
  { id: "roblox", name: "Roblox", category: "games", icon: "box", color: "#E2231A", defaultLimit: 45 },
  { id: "minecraft", name: "Minecraft", category: "games", icon: "grid", color: "#62B47A", defaultLimit: 45 },
  { id: "fortnite", name: "Fortnite", category: "games", icon: "crosshair", color: "#2F80ED", defaultLimit: 60 },
  { id: "clash-royale", name: "Clash Royale", category: "games", icon: "shield", color: "#0070DD", defaultLimit: 30 },
  { id: "candy-crush", name: "Candy Crush", category: "games", icon: "heart", color: "#FF6F00", defaultLimit: 30 },
  { id: "among-us", name: "Among Us", category: "games", icon: "users", color: "#C61111", defaultLimit: 30 },
  { id: "pubg", name: "PUBG Mobile", category: "games", icon: "crosshair", color: "#E8AA0E", defaultLimit: 60 },
  { id: "cod-mobile", name: "Call of Duty", category: "games", icon: "target", color: "#1E1E1E", defaultLimit: 60 },
  { id: "genshin", name: "Genshin Impact", category: "games", icon: "star", color: "#4B6EAF", defaultLimit: 60 },
  { id: "subway-surfers", name: "Subway Surfers", category: "games", icon: "zap", color: "#FF9800", defaultLimit: 30 },

  { id: "chrome", name: "Chrome", category: "productivity", icon: "globe", color: "#4285F4", defaultLimit: 60 },
  { id: "safari", name: "Safari", category: "productivity", icon: "compass", color: "#006CFF", defaultLimit: 60 },
  { id: "gmail", name: "Gmail", category: "productivity", icon: "mail", color: "#EA4335", defaultLimit: 30 },
  { id: "google-maps", name: "Google Maps", category: "productivity", icon: "map-pin", color: "#34A853", defaultLimit: 30 },
  { id: "google-drive", name: "Google Drive", category: "productivity", icon: "hard-drive", color: "#4285F4", defaultLimit: 30 },
  { id: "notion", name: "Notion", category: "productivity", icon: "file-text", color: "#000000", defaultLimit: 60 },
  { id: "slack", name: "Slack", category: "productivity", icon: "hash", color: "#4A154B", defaultLimit: 60 },
  { id: "zoom", name: "Zoom", category: "productivity", icon: "video", color: "#2D8CFF", defaultLimit: 60 },
  { id: "teams", name: "Microsoft Teams", category: "productivity", icon: "users", color: "#6264A7", defaultLimit: 60 },
  { id: "outlook", name: "Outlook", category: "productivity", icon: "mail", color: "#0078D4", defaultLimit: 30 },
  { id: "notes", name: "Notes", category: "productivity", icon: "edit-3", color: "#FFCC02", defaultLimit: 30 },
  { id: "calendar", name: "Calendar", category: "productivity", icon: "calendar", color: "#FF3B30", defaultLimit: 15 },

  { id: "amazon", name: "Amazon", category: "other", icon: "shopping-bag", color: "#FF9900", defaultLimit: 30 },
  { id: "uber", name: "Uber", category: "other", icon: "navigation", color: "#000000", defaultLimit: 15 },
  { id: "uber-eats", name: "Uber Eats", category: "other", icon: "package", color: "#06C167", defaultLimit: 15 },
  { id: "doordash", name: "DoorDash", category: "other", icon: "package", color: "#FF3008", defaultLimit: 15 },
  { id: "venmo", name: "Venmo", category: "other", icon: "dollar-sign", color: "#3D95CE", defaultLimit: 15 },
  { id: "cashapp", name: "Cash App", category: "other", icon: "dollar-sign", color: "#00D632", defaultLimit: 15 },
  { id: "photos", name: "Photos", category: "other", icon: "image", color: "#FF2D55", defaultLimit: 30 },
  { id: "weather", name: "Weather", category: "other", icon: "cloud", color: "#5AC8FA", defaultLimit: 10 },
  { id: "news", name: "News", category: "other", icon: "book-open", color: "#FC3158", defaultLimit: 30 },
  { id: "temu", name: "Temu", category: "other", icon: "shopping-bag", color: "#F26522", defaultLimit: 30 },
  { id: "shein", name: "SHEIN", category: "other", icon: "shopping-bag", color: "#000000", defaultLimit: 30 },
];
