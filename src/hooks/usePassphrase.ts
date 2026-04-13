"use client";

import { useState, useEffect } from "react";

const STORAGE_KEY = "otopost_passphrase";

// boxId ごとに合言葉を localStorage に保存・取得する
export function usePassphrase(boxId: string) {
  const key = `${STORAGE_KEY}_${boxId}`;
  const [passphrase, setPassphraseState] = useState<string>("");

  useEffect(() => {
    const stored = localStorage.getItem(key);
    if (stored) setPassphraseState(stored);
  }, [key]);

  const savePassphrase = (value: string) => {
    localStorage.setItem(key, value);
    setPassphraseState(value);
  };

  const clearPassphrase = () => {
    localStorage.removeItem(key);
    setPassphraseState("");
  };

  return { passphrase, savePassphrase, clearPassphrase };
}
