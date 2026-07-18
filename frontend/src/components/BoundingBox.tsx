import React, { useState } from 'react';

interface FaceBox {
  box: number[]; // [ymin, xmin, ymax, xmax] as fractions from 0.0 to 1.0
  confidence: number;
  landmarks?: {
    [key: string]: number[]; // [y, x] coordinates as fractions
  };
}

interface BoundingBoxProps {
  imageSrc: string;
  faces: FaceBox[];
  className?: string;
}

export const BoundingBox: React.FC<BoundingBoxProps> = ({
  imageSrc,
  faces,
  className = ""
}) => {
  const [hoveredBox, setHoveredBox] = useState<number | null>(null);

  return (
    <div className={`relative inline-block overflow-hidden rounded-xl border border-slate-800 bg-slate-950 ${className}`}>
      {/* Target Image */}
      <img
        src={imageSrc}
        alt="Analyzed facial target"
        className="max-h-[320px] w-auto object-contain block mx-auto"
      />

      {/* SVG overlays */}
      <div className="absolute inset-0 pointer-events-none">
        <svg className="w-full h-full absolute top-0 left-0" viewBox="0 0 100 100" preserveAspectRatio="none">
          {faces.map((face, index) => {
            const [ymin, xmin, ymax, xmax] = face.box;
            const y = ymin * 100;
            const x = xmin * 100;
            const width = (xmax - xmin) * 100;
            const height = (ymax - ymin) * 100;

            const isHovered = hoveredBox === index;

            return (
              <React.Fragment key={index}>
                {/* Bounding Box Rect */}
                <rect
                  x={`${x}%`}
                  y={`${y}%`}
                  width={`${width}%`}
                  height={`${height}%`}
                  fill="transparent"
                  stroke={isHovered ? "#2563EB" : "#10B981"}
                  strokeWidth="2"
                  className="pointer-events-auto cursor-pointer transition-colors duration-300"
                  style={{ vectorEffect: 'non-scaling-stroke' }}
                  onMouseEnter={() => setHoveredBox(index)}
                  onMouseLeave={() => setHoveredBox(null)}
                />
                
                {/* Confidence tag inside box */}
                <foreignObject
                  x={`${x}%`}
                  y={`${Math.max(0, y - 6)}%`}
                  width="80"
                  height="20"
                  className="pointer-events-none"
                >
                  <div className={`text-[8px] font-bold px-1 py-0.5 rounded text-white inline-block ${
                    isHovered ? 'bg-primary' : 'bg-emerald-500'
                  }`}>
                    Face: {Math.round(face.confidence * 100)}%
                  </div>
                </foreignObject>

                {/* Draw landmarks if hovered or active */}
                {face.landmarks && (isHovered || true) && Object.entries(face.landmarks).map(([landmarkName, coords], lIdx) => {
                  const [lY, lX] = coords;
                  return (
                    <circle
                      key={lIdx}
                      cx={`${lX * 100}%`}
                      cy={`${lY * 100}%`}
                      r="1.2"
                      fill={isHovered ? "#2563EB" : "#06B6D4"}
                      className="transition-all duration-300"
                    />
                  );
                })}
              </React.Fragment>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
export default BoundingBox;
