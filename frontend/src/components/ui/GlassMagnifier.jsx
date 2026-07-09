import { useState, useRef } from "react";

export function GlassMagnifier({
  imageSrc,
  imageAlt,
  largeImageSrc,
  magnifierSize = "45%",
  square = false,
  className = ""
}) {
  const [active, setActive] = useState(false);
  const [hasHovered, setHasHovered] = useState(false);
  const [[x, y], setXY] = useState([0, 0]);
  const [[imgWidth, imgHeight], setImgSize] = useState([0, 0]);
  const containerRef = useRef(null);

  const handleMouseEnter = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setImgSize([rect.width, rect.height]);
    setHasHovered(true);
    setActive(true);
  };

  const handleMouseMove = (e) => {
    const elem = containerRef.current;
    if (!elem) return;
    const { top, left, width, height } = elem.getBoundingClientRect();
    
    // Calculate cursor position relative to the image container
    const xPos = e.clientX - left;
    const yPos = e.clientY - top;

    setXY([xPos, yPos]);
    setImgSize([width, height]);
  };

  const handleMouseLeave = () => {
    setActive(false);
  };

  // Convert magnifierSize percentage to numerical dimensions
  const parsedPercent = parseFloat(magnifierSize) / 100 || 0.45;
  const lensSize = imgWidth * parsedPercent;
  const zoomFactor = 2.2; // Premium detail magnification level

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <img
        src={imageSrc}
        alt={imageAlt}
        className="w-full h-full object-contain pointer-events-none select-none"
      />

      {hasHovered && (
        <div
          style={{
            position: "absolute",
            pointerEvents: "none",
            height: `${lensSize}px`,
            width: `${lensSize}px`,
            borderRadius: square ? "0" : "50%",
            border: "2px solid rgba(255, 255, 255, 0.85)",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3), inset 0 0 15px rgba(0, 0, 0, 0.15)",
            backgroundColor: "#fff",
            backgroundImage: `url('${largeImageSrc || imageSrc}')`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${imgWidth * zoomFactor}px ${imgHeight * zoomFactor}px`,
            backgroundPosition: `${-x * zoomFactor + lensSize / 2}px ${-y * zoomFactor + lensSize / 2}px`,
            left: `${x}px`,
            top: `${y}px`,
            transform: `translate(-50%, -50%) scale(${active ? 1 : 0.6})`,
            opacity: active ? 1 : 0,
            transition: "transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.18s ease-out",
            zIndex: 30,
          }}
        />
      )}
    </div>
  );
}
