import React, { useEffect } from 'react';

const AdSenseAd = ({ 
  className = '',
  slot = '1077120084',
  format = 'fluid',
  layoutKey = '-g4+f-h-50+aq',
  fullWidthResponsive = false
}) => {
  useEffect(() => {
    try {
      if (window.adsbygoogle && window.adsbygoogle.length >= 0) {
        window.adsbygoogle.push({});
      }
    } catch (err) {
      console.log('AdSense Error:', err);
    }
  }, [slot, format]);

  return (
    <div className={`ad-container flex justify-center ${className}`}>
      <ins
        className="adsbygoogle"
        style={{
          display: 'block',
        }}
        data-ad-format={format}
        data-ad-layout-key={layoutKey}
        data-ad-client="ca-pub-7444598656166942"
        data-ad-slot={slot}
        {...(fullWidthResponsive && { 'data-full-width-responsive': 'true' })}
      ></ins>
    </div>
  );
};

export default AdSenseAd;
