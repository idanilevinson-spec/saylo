// Every word that has a drawing in KidsPicture.tsx. Kept apart from the
// drawings so content tests can check coverage without loading any JSX.
export const KIDS_PICTURE_NAMES = [
  "cat", "dog", "bird", "fish", "rabbit", "elephant",
  "apple", "bread", "milk", "egg", "cheese", "water",
  "door", "window", "bed", "chair", "table", "lamp",
  "shirt", "shoes", "socks", "hat", "dress", "coat",
  "sun", "cloud", "rain", "snow", "rainbow", "flower",
  "bus", "car", "train", "bag", "book", "pencil",
] as const;

export type KidsPictureName = (typeof KIDS_PICTURE_NAMES)[number];
