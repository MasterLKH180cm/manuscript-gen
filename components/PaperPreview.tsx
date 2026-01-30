import React, { useRef } from 'react';
import { PaperConfig } from '../types';

interface PaperPreviewProps {
  config: PaperConfig;
  content: string; // Explicit content for this page
  id?: string;
  className?: string;
}

const PaperPreview: React.FC<PaperPreviewProps> = ({ config, content, id, className = "" }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // A4 Dimensions in mm
  const A4_WIDTH_MM = 210;
  const A4_HEIGHT_MM = 297;

  // Calculate line height based on font size to align with grid
  // Standard vertical text often uses a line-height of 1.5 to 2.0 em
  const lineHeight = config.fontSize * 1.5; 

  return (
    <div 
      id={id}
      ref={containerRef}
      className={`bg-white shadow-lg mx-auto relative overflow-hidden transition-all ${className}`}
      style={{
        width: `${A4_WIDTH_MM}mm`,
        height: `${A4_HEIGHT_MM}mm`,
        // Ensure strictly A4 ratio
        aspectRatio: `${A4_WIDTH_MM}/${A4_HEIGHT_MM}`,
        padding: `${config.padding}mm`,
        boxSizing: 'border-box'
      }}
    >
      {/* Grid Background Layer */}
      {config.showGrid && (
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            // Apply padding to grid container so lines match text area
            top: `${config.padding}mm`,
            bottom: `${config.padding}mm`,
            left: `${config.padding}mm`,
            right: `${config.padding}mm`,
            // Vertical writing runs Right to Left. 
            backgroundImage: `repeating-linear-gradient(
              to left,
              ${config.gridColor},
              ${config.gridColor} 1px,
              transparent 1px,
              transparent ${lineHeight}pt
            )`,
            backgroundPosition: 'right top', // Start lines from right
            border: `1px solid ${config.gridColor}`,
          }}
        />
      )}

      {/* Content Layer */}
      <div 
        className="w-full h-full whitespace-pre-wrap break-words"
        style={{
          fontFamily: '"KaiTi", "BiauKai", "DFKai-SB", "楷体", serif',
          fontSize: `${config.fontSize}pt`,
          color: config.textColor,
          writingMode: 'vertical-rl',
          textOrientation: 'upright', // Keeps CJK characters upright
          lineHeight: `${lineHeight}pt`,
          letterSpacing: '0em', 
          height: '100%',
          // Ensure cursor doesn't affect layout
          cursor: 'default'
        }}
      >
        {content}
      </div>
    </div>
  );
};

export default PaperPreview;