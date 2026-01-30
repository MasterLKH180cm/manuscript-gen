import React from 'react';
import { PaperConfig } from '../types';
import { Settings, Type, Grid, FileText, Download, Printer } from 'lucide-react';

interface ControlPanelProps {
  config: PaperConfig;
  setConfig: React.Dispatch<React.SetStateAction<PaperConfig>>;
  onPrint: () => void;
  onDownloadPdf: () => void;
  isGenerating: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  config, 
  setConfig, 
  onPrint, 
  onDownloadPdf,
  isGenerating
}) => {
  
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setConfig({ ...config, text: e.target.value });
  };

  return (
    <div className="w-full md:w-80 bg-white border-r border-slate-200 flex flex-col h-full z-20 shadow-md">
      <div className="p-4 border-b border-slate-200 bg-slate-50">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          直書稿紙產生器
        </h1>
        <p className="text-xs text-slate-500 mt-1">傳統格式 A4 排版工具</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Text Input */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">文章內容</label>
          <textarea
            className="w-full h-48 p-3 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none font-sans"
            placeholder="請在此輸入文字..."
            value={config.text}
            onChange={handleTextChange}
          />
        </div>

        {/* Font Settings */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-medium pb-2 border-b border-slate-100">
            <Type className="w-4 h-4" />
            <span>文字設定</span>
          </div>
          
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-sm text-slate-600">字體大小 (pt)</label>
              <span className="text-sm font-mono text-slate-900">{config.fontSize}</span>
            </div>
            <input
              type="range"
              min="12"
              max="72"
              step="2"
              value={config.fontSize}
              onChange={(e) => setConfig({ ...config, fontSize: Number(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          <div>
             <label className="text-sm text-slate-600 block mb-2">文字顏色</label>
             <div className="flex gap-2">
                <button 
                  onClick={() => setConfig({...config, textColor: '#444444'})}
                  className={`w-8 h-8 rounded-full border-2 ${config.textColor === '#444444' ? 'border-indigo-500' : 'border-transparent'}`}
                  style={{ backgroundColor: '#444444' }}
                  title="深灰"
                />
                <button 
                  onClick={() => setConfig({...config, textColor: '#666666'})}
                  className={`w-8 h-8 rounded-full border-2 ${config.textColor === '#666666' ? 'border-indigo-500' : 'border-transparent'}`}
                  style={{ backgroundColor: '#666666' }}
                  title="中灰"
                />
                <button 
                  onClick={() => setConfig({...config, textColor: '#888888'})}
                  className={`w-8 h-8 rounded-full border-2 ${config.textColor === '#888888' ? 'border-indigo-500' : 'border-transparent'}`}
                  style={{ backgroundColor: '#888888' }}
                  title="淺灰"
                />
                <button 
                  onClick={() => setConfig({...config, textColor: '#000000'})}
                  className={`w-8 h-8 rounded-full border-2 ${config.textColor === '#000000' ? 'border-indigo-500' : 'border-transparent'}`}
                  style={{ backgroundColor: '#000000' }}
                  title="黑"
                />
             </div>
          </div>
        </div>

        {/* Paper Settings */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-medium pb-2 border-b border-slate-100">
            <Grid className="w-4 h-4" />
            <span>稿紙設定</span>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm text-slate-600">顯示格線</label>
            <input 
              type="checkbox"
              checked={config.showGrid}
              onChange={(e) => setConfig({...config, showGrid: e.target.checked})}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
            />
          </div>

           <div>
            <div className="flex justify-between mb-1">
              <label className="text-sm text-slate-600">邊界 (mm)</label>
              <span className="text-sm font-mono text-slate-900">{config.padding}</span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              step="5"
              value={config.padding}
              onChange={(e) => setConfig({ ...config, padding: Number(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>
        </div>
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
        {/* <button
          onClick={onPrint}
          className="w-full flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-300 py-2.5 px-4 rounded-md hover:bg-slate-50 transition-colors font-medium shadow-sm"
        >
          <Printer className="w-4 h-4" />
          預覽列印 (推薦)
        </button> */}
        <button
          onClick={onDownloadPdf}
          disabled={isGenerating}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 px-4 rounded-md hover:bg-indigo-700 transition-colors font-medium shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          {isGenerating ? "生成中..." : "下載 PDF"}
        </button>
        <p className="text-[10px] text-center text-slate-400">
           建議優先使用「預覽列印」並選擇「另存為 PDF」，格式最為精準。
        </p>
      </div>
    </div>
  );
};

export default ControlPanel;