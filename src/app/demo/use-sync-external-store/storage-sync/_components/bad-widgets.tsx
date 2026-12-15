"use client";

import { useLocalStorage } from "./use-local-storage-bad";
import { FavoriteBadgeView, FavoriteButtonView } from "./views";

const KEY = "storage-sync-bad";
const EMPTY: string[] = [];

export function BadButton() {
  const [items, setItems] = useLocalStorage(KEY, EMPTY);
  return (
    <FavoriteButtonView
      items={items}
      onAdd={() => setItems((prev) => [...prev, `item-${prev.length + 1}`])}
      onClear={() => setItems(() => [])}
    />
  );
}

export function BadBadge() {
  const [items] = useLocalStorage(KEY, EMPTY);
  return <FavoriteBadgeView items={items} />;
}
