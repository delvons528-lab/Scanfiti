export function BodyMapVisual() {
  return (
    <div className="body-map-visual" aria-hidden="true">
      <div className="visual-topline"><span>SCANF / GUIDED INTAKE</span><span>01 — 04</span></div>
      <svg className="body-map-svg" viewBox="0 0 560 600" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="scanGlow" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#F17654" stopOpacity="0" />
            <stop offset="0.5" stopColor="#F17654" stopOpacity="0.8" />
            <stop offset="1" stopColor="#F17654" stopOpacity="0" />
          </linearGradient>
          <clipPath id="figureClip"><path d="M278 105c-39 0-66 29-66 66 0 24 12 44 29 56l-12 36-60 21c-28 10-46 37-46 67v137h58l14-118 20-6-8 197h142l-8-197 20 6 14 118h58V351c0-30-18-57-46-67l-60-21-12-36c17-12 29-32 29-56 0-37-27-66-66-66Z" /></clipPath>
        </defs>
        <circle cx="280" cy="300" r="226" stroke="#73938B" strokeOpacity=".22" />
        <circle cx="280" cy="300" r="184" stroke="#73938B" strokeOpacity=".3" strokeDasharray="3 9" />
        <path d="M280 57v487M60 300h440" stroke="#73938B" strokeOpacity=".14" strokeDasharray="2 8" />
        <path d="M278 105c-39 0-66 29-66 66 0 24 12 44 29 56l-12 36-60 21c-28 10-46 37-46 67v137h58l14-118 20-6-8 197h142l-8-197 20 6 14 118h58V351c0-30-18-57-46-67l-60-21-12-36c17-12 29-32 29-56 0-37-27-66-66-66Z" fill="#DFE6D9" fillOpacity=".6" stroke="#F2F0E7" strokeWidth="2.5" />
        <g clipPath="url(#figureClip)">
          <path className="scan-sweep" d="M105 278h350v42H105z" fill="url(#scanGlow)" />
        </g>
        <path d="M216 255c21 18 42 28 64 28s43-10 64-28M220 366c18 8 38 12 60 12s42-4 60-12" stroke="#647E77" strokeOpacity=".55" strokeWidth="1.5" />
        <g className="map-marker marker-one"><circle cx="279" cy="182" r="19" fill="#F17654" fillOpacity=".16"/><circle cx="279" cy="182" r="7" fill="#F17654"/><circle cx="279" cy="182" r="3" fill="#FFF9EF"/></g>
        <g className="map-marker marker-two"><circle cx="279" cy="310" r="19" fill="#E5B755" fillOpacity=".2"/><circle cx="279" cy="310" r="7" fill="#E5B755"/><circle cx="279" cy="310" r="3" fill="#173F3A"/></g>
        <path d="M297 182h91l28-27h60M296 310h107l24 25h48" stroke="#D3D8CB" strokeOpacity=".72" strokeWidth="1.2" />
        <circle cx="476" cy="155" r="3" fill="#F17654"/><circle cx="475" cy="335" r="3" fill="#E5B755"/>
        <text x="426" y="145" fill="#E7E7D9" fontSize="11" fontFamily="sans-serif" letterSpacing="1.5">HEAD &amp; NECK</text>
        <text x="420" y="357" fill="#E7E7D9" fontSize="11" fontFamily="sans-serif" letterSpacing="1.5">ABDOMEN</text>
        <text x="82" y="522" fill="#C0CBBE" fontSize="10" fontFamily="sans-serif" letterSpacing="1.4">BODY MAP / FRONT</text>
        <text x="407" y="522" fill="#C0CBBE" fontSize="10" fontFamily="sans-serif" letterSpacing="1.4">NOT TO SCALE</text>
      </svg>
      <div className="visual-bottomline"><span><i /> BODY AREA SELECTED</span><span>GUIDANCE, NOT DIAGNOSIS</span></div>
      <span className="visual-orbit orbit-a" />
      <span className="visual-orbit orbit-b" />
    </div>
  );
}
