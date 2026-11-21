"use client";

// Add global declaration for ad loading status
declare global {
  interface Window {
    EverythingIsLife?: (key: string, param: string, num: number) => void;
    __AD_SCRIPTS_LOADED__?: boolean;
    __AD_CHECK_COMPLETE__?: boolean;
    __ADBLOCK_DETECTED__?: boolean;
  }
}

import useSupabaseUser from "@/hooks/useSupabaseUser";
import { isPremiumUser } from "@/utils/billing/premium";
import Script from "next/script";

const AdNetworkScript: React.FC = () => {
  const { data: user, isLoading } = useSupabaseUser();
  const isPremium = isPremiumUser(user);

  if (isLoading || isPremium) return null;

  return (
    <>
      {/*
      <Script id="popup-ad-tag" strategy="afterInteractive" data-cfasync="false">
        {`(function(){try{var s=document.createElement('script');s.dataset.zone='9408521';s.src='https://llvpn.com/tag.min.js';s.onload=function(){window.__AD_SCRIPTS_LOADED__=true};s.onerror=function(){window.__AD_CHECK_COMPLETE__=true;window.__ADBLOCK_DETECTED__=true};document.head.appendChild(s);}catch(e){}})();`}
      </Script>
      */}

      {/*
      <Script
        id="popup-ad-tag"
        src="//ph.cosedcost.com/rFE1GaTX8mMEsIn/142876"
        data-cfasync="false"
        strategy="afterInteractive"
        async
        onLoad={() => {
          (window as any).__AD_SCRIPTS_LOADED__ = true;
        }}
        onError={() => {
          (window as any).__AD_CHECK_COMPLETE__ = true;
          (window as any).__ADBLOCK_DETECTED__ = true;
        }}
      />

      <Script
        id="vignette-ad-tag"
        src="//bt.caulireid.com/sY7zeYbEtg1aa8J/142877"
        data-cfasync="false"
        strategy="afterInteractive"
        async
        onLoad={() => {
          (window as any).__AD_SCRIPTS_LOADED__ = true;
        }}
        onError={() => {
          (window as any).__AD_CHECK_COMPLETE__ = true;
          (window as any).__ADBLOCK_DETECTED__ = true;
        }}
      />
      */}

      {/*
      <Script
        id="mrmnd-popunder"
        src="https://ss.mrmnd.com/popunder.js"
        data-mndpopid="91db0ee6-089e-4386-8302-052f8aa0f530"
        data-delay-seconds="10"
        data-frequency-cap="4"
        data-frequency-cap-hours="1"
        data-fallback-type="TABUNDER"
        strategy="afterInteractive"
        async
        onLoad={() => {
          (window as any).__AD_SCRIPTS_LOADED__ = true;
        }}
        onError={() => {
          (window as any).__AD_CHECK_COMPLETE__ = true;
          (window as any).__ADBLOCK_DETECTED__ = true;
        }}
      />
      */}

     

      {/*
      <Script
        id="5gvci-ad-tag"
        src="https://5gvci.com/act/files/tag.min.js?z=10775744"
        data-cfasync="false"
        strategy="afterInteractive"
        async
        onLoad={() => {
          (window as any).__AD_SCRIPTS_LOADED__ = true;
        }}
        onError={() => {
          (window as any).__AD_CHECK_COMPLETE__ = true;
          (window as any).__ADBLOCK_DETECTED__ = true;
        }}
      />
      */}
      {/* Adcash popunder (disabled — uncomment to switch back)
      <Script
        id="aclib"
        src="//acscdn.com/script/aclib.js"
        strategy="afterInteractive"
        async
        onLoad={() => {
          (window as any).__AD_SCRIPTS_LOADED__ = true;
          try {
            if (!(window as any).__ACLIB_POP_DONE__ && (window as any).aclib) {
              (window as any).__ACLIB_POP_DONE__ = true;
              (window as any).aclib.runPop({ zoneId: "11355558" });
            }
          } catch {}
        }}
        onError={() => {
          (window as any).__AD_CHECK_COMPLETE__ = true;
          (window as any).__ADBLOCK_DETECTED__ = true;
        }}
      />
      <Script id="aclib-pop" strategy="afterInteractive">
        {`(function(){var n=0;var t=setInterval(function(){try{if(window.__ACLIB_POP_DONE__){clearInterval(t);return;}if(window.aclib&&window.aclib.runPop){window.__ACLIB_POP_DONE__=true;clearInterval(t);window.aclib.runPop({zoneId:'11355558'});}else if(++n>20){clearInterval(t);}}catch(e){clearInterval(t);}},500);})();`}
      </Script>
      */}

      <Script
        id="aarems-ad-tag"
        src="https://aarems.org/1/59098f7ebbf721cd0866636230c2385b"
        data-cfasync="false"
        strategy="afterInteractive"
        async
        onLoad={() => {
          (window as any).__AD_SCRIPTS_LOADED__ = true;
        }}
        onError={() => {
          (window as any).__AD_CHECK_COMPLETE__ = true;
          (window as any).__ADBLOCK_DETECTED__ = true;
        }}
      />
      <Script id="ad-loaded-marker" strategy="afterInteractive">
        {`
          setTimeout(function() {
            if (typeof window !== 'undefined' && !window.__AD_SCRIPTS_LOADED__) {
              window.__AD_CHECK_COMPLETE__ = true;
            }
          }, 2000);
        `}
      </Script>
    </>
  );
};

export default AdNetworkScript;
