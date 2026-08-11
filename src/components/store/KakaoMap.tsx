"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    kakao?: {
      maps: {
        load: (callback: () => void) => void;
        LatLng: new (latitude: number, longitude: number) => unknown;
        Map: new (container: HTMLElement, options: { center: unknown; level: number }) => unknown;
      };
    };
  }
}

const DEFAULT_LOCATION = { latitude: 37.5666805, longitude: 126.9784147 };
const appKey = process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY;

export default function KakaoMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [didFailToLoad, setDidFailToLoad] = useState(false);

  useEffect(() => {
    if (!appKey) return;

    const renderMap = () => {
      if (!containerRef.current || !window.kakao?.maps) return;
      const center = new window.kakao.maps.LatLng(DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude);
      new window.kakao.maps.Map(containerRef.current, { center, level: 6 });
    };

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-kakao-map-sdk="true"]');
    if (existingScript) {
      window.kakao?.maps.load(renderMap);
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.dataset.kakaoMapSdk = "true";
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=${appKey}`;
    script.onload = () => window.kakao?.maps.load(renderMap);
    script.onerror = () => setDidFailToLoad(true);
    document.head.appendChild(script);
  }, []);

  if (!appKey || didFailToLoad) {
    return <p className="rounded-xl bg-orange-50 p-5 text-sm text-stone-600">지도는 API 키 설정 후 표시됩니다.</p>;
  }

  return <div className="h-56 w-full rounded-xl bg-orange-50" ref={containerRef} />;
}
