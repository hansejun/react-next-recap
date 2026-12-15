"use client";

import { useLocalStorage } from "./use-local-storage";
import { FavoriteBadgeView, FavoriteButtonView } from "./views";

const KEY = "storage-sync-good";
const EMPTY: string[] = [];

export function GoodButton() {
  const [items, setItems] = useLocalStorage(KEY, EMPTY);
  return (
    <FavoriteButtonView
      items={items}
      onAdd={() => setItems((prev) => [...prev, `item-${prev.length + 1}`])}
      onClear={() => setItems(() => [])}
    />
  );
}

export function GoodBadge() {
  const [items] = useLocalStorage(KEY, EMPTY);
  return <FavoriteBadgeView items={items} />;
}
