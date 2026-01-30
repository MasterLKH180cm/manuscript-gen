export interface PaperConfig {
  text: string;
  fontSize: number; // in pt
  textColor: string;
  gridColor: string;
  showGrid: boolean;
  padding: number; // in mm
}

// Declaration for the external libraries loaded via script tag
declare global {
  interface Window {
    html2pdf: any;
    jspdf: any;
  }
}