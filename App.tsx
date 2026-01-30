import React, { useState, useRef, useMemo } from 'react';
import ControlPanel from './components/ControlPanel';
import PaperPreview from './components/PaperPreview';
import { PaperConfig } from './types';

function App() {
  const [isGenerating, setIsGenerating] = useState(false);
  
  // No longer need printRef for PDF generation, only for native print if needed.
  // We keep the logic mostly for the screen preview.

  const [config, setConfig] = useState<PaperConfig>({
    text: `春眠不覺曉，處處聞啼鳥。
夜來風雨聲，花落知多少。

（這是一個自動分頁的測試）
（當文字長度超過一頁時，系統會自動將其切割到下一張稿紙。）

君不見黃河之水天上來，奔流到海不復回。
君不見高堂明鏡悲白髮，朝如青絲暮成雪。
人生得意須盡歡，莫使金樽空對月。
天生我材必有用，千金散盡還復來。
烹羊宰牛且為樂，會須一飲三百杯。
岑夫子，丹丘生，將進酒，杯莫停。
與君歌一曲，請君為我傾耳聽。
鐘鼓饌玉不足貴，但願長醉不願醒。
古來聖賢皆寂寞，惟有飲者留其名。
陳王昔時宴平樂，斗酒十千恣歡謔。
主人何為言少錢，徑須沽取對君酌。
五花馬，千金裘，呼兒將出換美酒，與爾同銷萬古愁。`,
    fontSize: 28,
    textColor: '#666666',
    gridColor: '#e5e7eb', // Tailwind slate-200
    showGrid: true,
    padding: 20
  });

  // Pagination Logic
  const pages = useMemo(() => {
    const MM_TO_PT = 2.83465;
    
    // Convert Page dimensions to Points
    const pageWidthPt = 210 * MM_TO_PT;
    const pageHeightPt = 297 * MM_TO_PT;
    const paddingPt = config.padding * MM_TO_PT;
    
    // Effective content area in Points
    const contentWidth = pageWidthPt - (paddingPt * 2);
    const contentHeight = pageHeightPt - (paddingPt * 2);
    
    // Font metrics in Points
    const fontSize = config.fontSize;
    const lineHeight = fontSize * 1.5;
    
    // Capacity
    const linesPerPage = Math.floor(contentWidth / lineHeight);
    const charsPerLine = Math.floor(contentHeight / fontSize);
    
    if (linesPerPage <= 0 || charsPerLine <= 0) return [""];

    const resultPages: string[] = [];
    let currentLines: string[] = [];
    
    const paragraphs = config.text.split('\n');
    
    for (const paragraph of paragraphs) {
       let remainingText = paragraph;
       
       if (remainingText === "") {
            currentLines.push("");
            if (currentLines.length >= linesPerPage) {
                resultPages.push(currentLines.join('\n'));
                currentLines = [];
            }
            continue;
       }

       while (remainingText.length > 0) {
          const chunk = remainingText.slice(0, charsPerLine);
          remainingText = remainingText.slice(charsPerLine);
          
          currentLines.push(chunk);
          
          if (currentLines.length >= linesPerPage) {
              resultPages.push(currentLines.join('\n'));
              currentLines = [];
          }
       }
    }
    
    if (currentLines.length > 0) {
        resultPages.push(currentLines.join('\n'));
    }
    
    return resultPages.length > 0 ? resultPages : [""];
  }, [config.text, config.fontSize, config.padding]);

  // Native Print Handler
  const handlePrint = () => {
    window.print();
  };

  // Canvas-based PDF Generator
  const handleDownloadPdf = async () => {
    if (!window.jspdf) {
      alert("PDF 庫未加載，請稍後再試或重新整理");
      return;
    }

    setIsGenerating(true);

    try {
      // Access jsPDF from global window.jspdf object
      const { jsPDF } = window.jspdf;
      
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      });

      // Canvas configuration
      const SCALE = 2; // Higher scale for better quality
      const A4_WIDTH_MM = 210;
      const A4_HEIGHT_MM = 297;
      const MM_TO_PX = 3.7795275591; // 1mm = ~3.78px at 96dpi. We use a custom scale.
      
      // We will work in "internal canvas pixels"
      // Let's define a high resolution canvas width/height
      const canvasWidth = A4_WIDTH_MM * MM_TO_PX * SCALE;
      const canvasHeight = A4_HEIGHT_MM * MM_TO_PX * SCALE;

      // Helper to convert MM to Canvas PX
      const mm2px = (mm: number) => mm * MM_TO_PX * SCALE;
      // Helper to convert PT to Canvas PX (1pt = 1/72 inch, 1 inch = 25.4mm)
      // 1pt = 0.352778mm
      const pt2px = (pt: number) => pt * 0.352778 * MM_TO_PX * SCALE;

      const canvas = document.createElement('canvas');
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      const ctx = canvas.getContext('2d');

      if (!ctx) throw new Error("Canvas context failed");

      // Iterate through pages
      for (let i = 0; i < pages.length; i++) {
        if (i > 0) doc.addPage();

        const pageContent = pages[i];
        
        // 1. Clear Background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // 2. Draw Grid
        if (config.showGrid) {
           const paddingPx = mm2px(config.padding);
           const contentWidthPx = canvasWidth - (paddingPx * 2);
           const lineHeightPt = config.fontSize * 1.5;
           const lineHeightPx = pt2px(lineHeightPt);
           
           ctx.strokeStyle = config.gridColor;
           ctx.lineWidth = 1 * SCALE;
           ctx.beginPath();
           
           // Border
           ctx.strokeRect(paddingPx, paddingPx, contentWidthPx, canvasHeight - (paddingPx * 2));

           // Vertical Lines
           // We draw lines from Right to Left to match the visual grid
           // Starting from right padding edge
           let currentX = canvasWidth - paddingPx;
           
           while (currentX > paddingPx) {
             ctx.moveTo(currentX, paddingPx);
             ctx.lineTo(currentX, canvasHeight - paddingPx);
             currentX -= lineHeightPx;
           }
           ctx.stroke();
        }

        // 3. Draw Text
        // Font setup
        const fontSizePx = pt2px(config.fontSize);
        ctx.font = `${fontSizePx}px "KaiTi", "BiauKai", "DFKai-SB", "楷体", serif`;
        ctx.fillStyle = config.textColor;
        ctx.textBaseline = 'top';
        ctx.textAlign = 'center'; // Center text horizontally within the column

        const lineHeightPt = config.fontSize * 1.5;
        const lineHeightPx = pt2px(lineHeightPt);
        const paddingPx = mm2px(config.padding);
        
        // Split page content into columns (lines)
        // Since our page splitting logic returns a string joined by '\n',
        // splitting by '\n' gives us the columns.
        const columns = pageContent.split('\n');

        // Start from Right
        let cursorX = canvasWidth - paddingPx - (lineHeightPx / 2); // Center of the first column
        
        for (const colText of columns) {
           let cursorY = paddingPx;
           
           for (const char of colText) {
             // Draw char
             ctx.fillText(char, cursorX, cursorY);
             cursorY += fontSizePx;
           }
           
           // Move to next column (Left)
           cursorX -= lineHeightPx;
        }

        // 4. Add to PDF
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        doc.addImage(imgData, 'JPEG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM);
      }

      doc.save('manuscript.pdf');
      setIsGenerating(false);

    } catch (error) {
      console.error(error);
      setIsGenerating(false);
      alert("生成失敗，請重試");
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-100 overflow-hidden relative">
      {/* Sidebar Controls */}
      <ControlPanel 
        config={config} 
        setConfig={setConfig} 
        onPrint={handlePrint}
        onDownloadPdf={handleDownloadPdf}
        isGenerating={isGenerating}
      />

      {/* Main Preview Area (Screen) */}
      <div className="flex-1 overflow-auto bg-slate-200/50 p-8 flex justify-center relative z-0">
        <div className="flex flex-col gap-8 transform scale-[0.6] sm:scale-[0.7] md:scale-[0.8] lg:scale-[0.9] xl:scale-100 origin-top transition-transform duration-300 pb-20">
          {pages.map((pageContent, idx) => (
             <div key={idx} className="relative">
                <PaperPreview config={config} content={pageContent} id={`preview-page-${idx}`} />
                <div className="absolute -left-12 top-0 text-slate-400 text-sm font-mono">
                  {idx + 1}
                </div>
             </div>
          ))}
        </div>
      </div>

      {/* 
        Print Area (Only for Native Browser Print)
        We use this for window.print(), but NOT for the PDF download anymore.
      */}
      <div id="print-root" className="hidden">
        {pages.map((pageContent, idx) => (
          <div key={idx} className="print-page">
            <PaperPreview 
              config={config} 
              content={pageContent} 
              className="shadow-none"
            />
          </div>
        ))}
      </div>

      {/* Loading Overlay */}
      {isGenerating && (
        <div className="fixed inset-0 bg-black/70 z-[10001] flex flex-col items-center justify-center text-white backdrop-blur-sm">
           <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent mb-4"></div>
           <p className="text-xl font-bold">正在生成 PDF...</p>
           <p className="text-sm text-slate-300 mt-2">正在繪製文字...</p>
        </div>
      )}
    </div>
  );
}

export default App;