"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    kakao?: {
      maps: {
        load: (callback: () => void) => void;
        LatLng: new (latitude: number, longitude: number) => unknown;
        Map: new (container: HTMLElement, options: { center: unknown; level: number }) => unknown;
        Marker: new (options: { map: unknown; position: unknown }) => unknown;
      };
    };
  }
}

const appKey = process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY;

/** 키가 없거나 SDK 를 못 불러오면 아무것도 그리지 않는다. 길 찾기는 바깥의 카카오맵 링크가 맡는다. */
export default function KakaoMap({ lat, lng }: { lat: number; lng: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [didFailToLoad, setDidFailToLoad] = useState(false);

  useEffect(() => {
    if (!appKey) return;

    const renderMap = () => {
      if (!containerRef.current || !window.kakao?.maps) return;
      const position = new window.kakao.maps.LatLng(lat, lng);
      const map = new window.kakao.maps.Map(containerRef.current, { center: position, level: 4 });
      new window.kakao.maps.Marker({ map, position });
    };

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-kakao-map-sdk="true"]');
    if (existingScript) {
      // 다른 화면에서 이미 넣은 스크립트가 아직 내려받는 중일 수 있다.
      if (window.kakao?.maps) window.kakao.maps.load(renderMap);
      else existingScript.addEventListener("load", () => window.kakao?.maps.load(renderMap), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.dataset.kakaoMapSdk = "true";
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=${appKey}`;
    script.onload = () => window.kakao?.maps.load(renderMap);
    script.onerror = () => setDidFailToLoad(true);
    document.head.appendChild(script);
  }, [lat, lng]);

  if (!appKey || didFailToLoad) return null;

  return <div className="mt-3 h-44 w-full overflow-hidden rounded-2xl bg-fill" ref={containerRef} />;
}
