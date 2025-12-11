import React, { useState, useEffect, useMemo } from 'react';

import { 

  Search, 

  BarChart2, 

  Share2, 

  Download, 

  FileText, 

  Filter, 

  Activity, 

  ChevronRight, 

  Database, 

  PlusCircle, 

  Info,

  Menu,

  X,

  Microscope,

  Dna,

  Layers,

  ArrowRight

} from 'lucide-react';

import { 

  ScatterChart, 

  Scatter, 

  XAxis, 

  YAxis, 

  CartesianGrid, 

  Tooltip, 

  ResponsiveContainer, 

  Label,

  ReferenceLine,

  BarChart,

  Bar,

  Cell

} from 'recharts';



// --- MOCK DATA & CONSTANTS ---



const FEATURED_STUDY = {

  id: "GSE131847",

  title: "Early precursors and molecular determinants of tissue-resident memory CD8+ T lymphocytes",

  authors: "Nadia S. Kurd, Zhaoren He, et al. (Chang & Yeo Labs)",

  journal: "Science Immunology – May 2020",

  organism: "Mus musculus",

  tissue: "Spleen, Small Intestine (siIEL)",

  abstract: "scRNA-seq analysis of CD8+ T cells from spleen and small intestine epithelium across viral infection, revealing transcriptional heterogeneity and early precursors of tissue-resident memory T cells (T_RM).",

  stats: { cells: "12,403", genes: "22,100" }

};



const GENE_LIST = [

  "Cd69", "Itgae", "Ccr9", "Fabp1", "Fabp2", "Tgfbr2", // T_RM / siIEL

  "Klf2", "S1pr1", "Ccr7", "Batf", "Zeb2", "Il2ra",    // Circulating / Spleen

  "Nr4a1", "Nr4a2", "Nr4a3", "Junb", "Fosl2", "Bhlhe40", "Runx3", "Ahr", // TFs

  "Id3", "Bcl2", // Precursors

  "Ezh2", "Dnmt1", "Mki67" // Proliferation

];



// Mock UMAP Data Generation

const generateUMAPData = () => {

  const points = [];

  const clusters = [

    { id: "Terminal Effector", color: "#94a3b8", xBase: 10, yBase: 10, count: 40 },

    { id: "Memory Precursor", color: "#60a5fa", xBase: 30, yBase: 15, count: 35 },

    { id: "T_CM", color: "#3b82f6", xBase: 40, yBase: 40, count: 30 },

    { id: "T_EM", color: "#2563eb", xBase: 20, yBase: 35, count: 30 },

    { id: "T_RM Cluster 3", color: "#10b981", xBase: 70, yBase: 60, count: 45 },

    { id: "T_RM Cluster 29", color: "#059669", xBase: 85, yBase: 50, count: 25 },

    { id: "T_RM Cluster 17", color: "#047857", xBase: 75, yBase: 75, count: 30 },

    { id: "T_RM Cluster 19", color: "#065f46", xBase: 60, yBase: 80, count: 20 },

  ];



  clusters.forEach(c => {

    for (let i = 0; i < c.count; i++) {

      points.push({

        id: Math.random().toString(36).substr(2, 9),

        cluster: c.id,

        x: c.xBase + (Math.random() * 15 - 7.5),

        y: c.yBase + (Math.random() * 15 - 7.5),

        baseColor: c.color,

        // Mock expression values for dynamic coloring

        expression: {

          "Cd69": c.id.includes("T_RM") ? Math.random() * 5 + 5 : Math.random() * 2,

          "Itgae": c.id.includes("T_RM") ? Math.random() * 6 + 4 : Math.random() * 1,

          "Klf2": c.id.includes("T_RM") ? Math.random() * 2 : Math.random() * 6 + 4,

          "Ezh2": c.id.includes("Effector") ? Math.random() * 7 + 3 : Math.random() * 2,

          "Nr4a2": c.id.includes("Cluster 17") ? Math.random() * 8 + 2 : Math.random() * 1,

        }

      });

    }

  });

  return points;

};



// Mock Volcano Data (Spleen vs siIEL Day 4)

const VOLCANO_DATA = [

  { gene: "Cd69", log2FC: 4.5, pval: 50, type: "up" },

  { gene: "Itgae", log2FC: 3.8, pval: 45, type: "up" },

  { gene: "Ccr9", log2FC: 3.2, pval: 30, type: "up" },

  { gene: "Fabp1", log2FC: 2.8, pval: 25, type: "up" },

  { gene: "Tgfbr2", log2FC: 2.1, pval: 20, type: "up" },

  { gene: "Batf", log2FC: -2.5, pval: 35, type: "down" },

  { gene: "Zeb2", log2FC: -3.1, pval: 40, type: "down" },

  { gene: "Il2ra", log2FC: -2.8, pval: 28, type: "down" },

  { gene: "S1pr1", log2FC: -4.2, pval: 55, type: "down" },

  { gene: "Actb", log2FC: 0.1, pval: 0.5, type: "ns" },

  { gene: "Gapdh", log2FC: -0.2, pval: 0.2, type: "ns" },

];



// Mock Network Data (Nr4a2 Co-expression)

const NETWORK_NODES = [

  { id: "Nr4a2", type: "hub", x: 200, y: 200 },

  { id: "Junb", type: "leaf", x: 150, y: 150 },

  { id: "Fosl2", type: "leaf", x: 250, y: 150 },

  { id: "Cd69", type: "leaf", x: 150, y: 250 },

  { id: "Itgae", type: "leaf", x: 250, y: 250 },

  { id: "Dgat1", type: "leaf", x: 120, y: 200 },

  { id: "Ctla4", type: "leaf", x: 280, y: 200 },

];



// --- COMPONENTS ---



// 1. HEADER

const Header = ({ setPage }) => (

  <header className="bg-white border-b border-slate-200 sticky top-0 z-50">

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      <div className="flex justify-between items-center h-16">

        <div className="flex items-center cursor-pointer" onClick={() => setPage('home')}>

          <div className="bg-blue-600 p-2 rounded-lg mr-3">

            <Dna className="h-6 w-6 text-white" />

          </div>

          <span className="text-xl font-bold text-slate-900 tracking-tight">EasySeq</span>

        </div>

        <nav className="hidden md:flex space-x-8">

          <button onClick={() => setPage('home')} className="text-slate-600 hover:text-blue-600 font-medium">Home</button>

          <button onClick={() => setPage('study')} className="text-slate-600 hover:text-blue-600 font-medium">Browse Data</button>

          <button onClick={() => setPage('request')} className="text-slate-600 hover:text-blue-600 font-medium">Submit Study</button>

        </nav>

        <div className="md:hidden">

          <Menu className="h-6 w-6 text-slate-600" />

        </div>

      </div>

    </div>

  </header>

);



// 2. LANDING PAGE

const LandingPage = ({ setPage }) => (

  <div className="bg-slate-50 min-h-screen">

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">

      <div className="text-center max-w-3xl mx-auto mb-16">

        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6">

          Explore Single-Cell RNA-seq Data <br />

          <span className="text-blue-600">Without Coding</span>

        </h1>

        <p className="text-xl text-slate-600 mb-8">

          EasySeq enables interactive exploration of curated single-cell RNA-seq datasets with advanced visualization tools designed for immunologists.

        </p>

        

        <div className="relative max-w-2xl mx-auto">

          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">

            <Search className="h-5 w-5 text-slate-400" />

          </div>

          <input

            type="text"

            className="block w-full pl-10 pr-12 py-4 border border-slate-300 rounded-xl leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"

            placeholder="Search cell type (e.g., CD8 T cells, macrophages...)"

          />

          <button 

            onClick={() => setPage('study')}

            className="absolute inset-y-2 right-2 px-6 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"

          >

            Search

          </button>

        </div>

      </div>



      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

        {/* Featured Study Card */}

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow p-6">

          <div className="flex justify-between items-start mb-4">

            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">

              Featured

            </span>

            <span className="text-xs text-slate-500">Science Immunology</span>

          </div>

          <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2">

            {FEATURED_STUDY.title}

          </h3>

          <p className="text-sm text-slate-600 mb-4 line-clamp-3">

            {FEATURED_STUDY.abstract}

          </p>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">

            <div className="text-xs text-slate-500">

              <span className="block font-semibold text-slate-700">{FEATURED_STUDY.stats.cells}</span> Cells

            </div>

            <button 

              onClick={() => setPage('study')}

              className="text-blue-600 font-medium text-sm flex items-center hover:underline"

            >

              View Study <ArrowRight className="h-4 w-4 ml-1" />

            </button>

          </div>

        </div>



        {/* Placeholder Cards */}

        {[1, 2].map((i) => (

          <div key={i} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 opacity-60">

            <div className="h-4 w-20 bg-slate-200 rounded mb-4"></div>

            <div className="h-6 w-full bg-slate-200 rounded mb-2"></div>

            <div className="h-6 w-3/4 bg-slate-200 rounded mb-4"></div>

            <div className="h-20 w-full bg-slate-100 rounded mb-4"></div>

            <div className="flex justify-between">

               <div className="h-4 w-12 bg-slate-200 rounded"></div>

               <div className="h-4 w-20 bg-slate-200 rounded"></div>

            </div>

          </div>

        ))}

      </div>

    </div>

  </div>

);



// 3. STUDY DASHBOARD (The Core)

const StudyDashboard = ({ setPage }) => {

  const [activeTab, setActiveTab] = useState('umap');

  const [selectedGene, setSelectedGene] = useState('');

  const [colorBy, setColorBy] = useState('cluster'); // 'cluster' | 'expression'

  const [points, setPoints] = useState([]);



  // Load mock points on mount

  useEffect(() => {

    setPoints(generateUMAPData());

  }, []);



  // Update logic for "Q&A" interactions

  const handleAnalysisRequest = (type, gene = '') => {

    if (type === 'volcano') {

      setActiveTab('volcano');

    } else if (type === 'network') {

      setActiveTab('network');

    } else if (type === 'expression') {

      setActiveTab('violin');

      setSelectedGene(gene);

    }

  };



  return (

    <div className="bg-slate-50 min-h-screen pb-12">

      {/* Study Header */}

      <div className="bg-white border-b border-slate-200 py-8 px-4 sm:px-6 lg:px-8">

        <div className="max-w-7xl mx-auto">

          <div className="flex flex-col md:flex-row md:justify-between md:items-start">

            <div className="max-w-4xl">

              <div className="flex items-center space-x-2 text-sm text-blue-600 font-medium mb-2">

                <span>{FEATURED_STUDY.journal}</span>

                <span>•</span>

                <span>{FEATURED_STUDY.id}</span>

              </div>

              <h1 className="text-3xl font-bold text-slate-900 mb-3">{FEATURED_STUDY.title}</h1>

              <p className="text-slate-600 leading-relaxed mb-4">{FEATURED_STUDY.abstract}</p>

              <div className="flex flex-wrap gap-4 text-sm text-slate-500">

                <div className="flex items-center"><Microscope className="h-4 w-4 mr-1" /> {FEATURED_STUDY.organism}</div>

                <div className="flex items-center"><Layers className="h-4 w-4 mr-1" /> {FEATURED_STUDY.tissue}</div>

                <div className="flex items-center"><Database className="h-4 w-4 mr-1" /> 10x Genomics Chromium</div>

              </div>

            </div>

            <div className="mt-4 md:mt-0">

               <a href="#" className="inline-flex items-center px-4 py-2 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50">

                 Original Paper <Share2 className="ml-2 h-4 w-4" />

               </a>

            </div>

          </div>

        </div>

      </div>



      {/* Main Analysis Area */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          

          {/* Sidebar: Filters & Controls */}

          <div className="lg:col-span-1 space-y-6">

            

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">

              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 flex items-center">

                <Filter className="h-4 w-4 mr-2" /> Experimental Design

              </h3>

              

              <div className="space-y-4">

                <div>

                  <label className="block text-xs font-medium text-slate-500 mb-1">Tissue</label>

                  <select className="block w-full text-sm border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500">

                    <option>All Tissues</option>

                    <option>Spleen</option>

                    <option>Small Intestine (siIEL)</option>

                  </select>

                </div>

                <div>

                  <label className="block text-xs font-medium text-slate-500 mb-1">Timepoint</label>

                  <select className="block w-full text-sm border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500">

                    <option>All Timepoints</option>

                    <option>Naïve</option>

                    <option>Day 4</option>

                    <option>Day 7 (Effector)</option>

                    <option>Day 60+ (Memory)</option>

                  </select>

                </div>

              </div>

            </div>



            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">

              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 flex items-center">

                <Activity className="h-4 w-4 mr-2" /> Gene Search

              </h3>

              <div className="relative mb-4">

                <input 

                  type="text" 

                  placeholder="Enter gene (e.g. Cd69)" 

                  className="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"

                  value={selectedGene}

                  onChange={(e) => setSelectedGene(e.target.value)}

                />

                <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />

              </div>

              <div className="flex flex-wrap gap-2">

                {['Cd69', 'Itgae', 'Klf2', 'S1pr1', 'Ezh2'].map(gene => (

                  <button 

                    key={gene}

                    onClick={() => {

                      setSelectedGene(gene);

                      setColorBy('expression');

                    }}

                    className={`px-2 py-1 text-xs rounded-full border transition-colors ${selectedGene === gene ? 'bg-blue-100 border-blue-300 text-blue-800' : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-blue-300'}`}

                  >

                    {gene}

                  </button>

                ))}

              </div>

            </div>



            <div className="bg-blue-50 rounded-lg p-5 border border-blue-100">

              <h3 className="text-sm font-bold text-blue-900 mb-3">Analysis Questions</h3>

              <ul className="space-y-3">

                <li>

                  <button onClick={() => handleAnalysisRequest('volcano')} className="text-left text-xs text-blue-800 hover:text-blue-600 hover:underline">

                    Q1: Diff. exp. between siIEL and Spleen at Day 4?

                  </button>

                </li>

                <li>

                  <button onClick={() => handleAnalysisRequest('network')} className="text-left text-xs text-blue-800 hover:text-blue-600 hover:underline">

                    Q2: Which genes co-express with Nr4a2?

                  </button>

                </li>

                <li>

                  <button onClick={() => handleAnalysisRequest('expression', 'Ezh2')} className="text-left text-xs text-blue-800 hover:text-blue-600 hover:underline">

                    Q3: How does Ezh2 expression vary among precursors?

                  </button>

                </li>

              </ul>

            </div>



          </div>



          {/* Main Visualization Area */}

          <div className="lg:col-span-3">

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 min-h-[600px] flex flex-col">

              

              {/* Tabs */}

              <div className="flex border-b border-slate-200">

                {[

                  { id: 'umap', label: 'UMAP Embedding', icon: Layers },

                  { id: 'violin', label: 'Violin / Dot Plot', icon: BarChart2 },

                  { id: 'volcano', label: 'Volcano Plot', icon: Activity },

                  { id: 'network', label: 'Gene Network', icon: Share2 },

                ].map(tab => (

                  <button

                    key={tab.id}

                    onClick={() => setActiveTab(tab.id)}

                    className={`flex items-center px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? 'border-blue-600 text-blue-600 bg-blue-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}

                  >

                    <tab.icon className="h-4 w-4 mr-2" />

                    {tab.label}

                  </button>

                ))}

              </div>



              {/* Toolbar */}

              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">

                <div className="flex items-center space-x-4">

                  {activeTab === 'umap' && (

                     <div className="flex bg-white rounded-md shadow-sm">

                       <button 

                         onClick={() => setColorBy('cluster')}

                         className={`px-3 py-1.5 text-xs font-medium rounded-l-md border border-r-0 ${colorBy === 'cluster' ? 'bg-slate-100 text-slate-900 border-slate-300' : 'text-slate-600 border-slate-200 hover:bg-slate-50'}`}

                       >

                         Color by Cluster

                       </button>

                       <button 

                         onClick={() => setColorBy('expression')}

                         className={`px-3 py-1.5 text-xs font-medium rounded-r-md border ${colorBy === 'expression' ? 'bg-slate-100 text-slate-900 border-slate-300' : 'text-slate-600 border-slate-200 hover:bg-slate-50'}`}

                       >

                         Color by Expression

                       </button>

                     </div>

                  )}

                  {activeTab === 'violin' && (

                    <span className="text-sm text-slate-600">

                      Gene: <span className="font-bold italic">{selectedGene || "Select a gene"}</span>

                    </span>

                  )}

                </div>

                <div className="flex space-x-2">

                  <button className="p-2 text-slate-400 hover:text-slate-600" title="Download SVG">

                    <Download className="h-4 w-4" />

                  </button>

                </div>

              </div>



              {/* Chart Container */}

              <div className="flex-1 p-6 relative overflow-hidden bg-white">

                

                {activeTab === 'umap' && (

                  <UMAPVisualization points={points} colorBy={colorBy} selectedGene={selectedGene} />

                )}



                {activeTab === 'volcano' && (

                  <VolcanoPlot data={VOLCANO_DATA} />

                )}



                {activeTab === 'network' && (

                  <NetworkPlot nodes={NETWORK_NODES} />

                )}



                {activeTab === 'violin' && (

                  <ViolinPlot gene={selectedGene || 'Cd69'} />

                )}



              </div>

              

              <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between">

                <span>Total Cells: 12,403</span>

                <span>Clustering: Louvain (res 0.6)</span>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

};



// --- VISUALIZATION SUB-COMPONENTS ---



const UMAPVisualization = ({ points, colorBy, selectedGene }) => {

  // Simple check for valid gene expression in mock data

  const hasExpression = (p) => p.expression && p.expression[selectedGene] !== undefined;



  return (

    <div className="w-full h-full min-h-[500px] flex items-center justify-center relative">

      <svg viewBox="0 0 100 100" className="w-full h-full max-w-2xl">

        {points.map((p, i) => {

          let fill = p.baseColor;

          let opacity = 0.7;

          let r = 1.2;



          if (colorBy === 'expression') {

            if (selectedGene && hasExpression(p)) {

              // Expression gradient logic

              const val = p.expression[selectedGene];

              // Normalized mostly 0-10

              const intensity = Math.min(val / 8, 1);

              fill = `rgb(${Math.round(220 - 220 * intensity)}, ${Math.round(220 - 220 * intensity)}, ${Math.round(255 - 50 * intensity)})`;

              if (intensity > 0.5) fill = `rgb(${Math.round(255 * intensity)}, 0, 0)`; // Red for high

              opacity = 0.8;

              r = intensity > 0.5 ? 1.5 : 1;

            } else {

              fill = '#e2e8f0'; // Grey if no gene selected or found

              opacity = 0.3;

            }

          }



          return (

            <circle

              key={p.id}

              cx={p.x}

              cy={p.y}

              r={r}

              fill={fill}

              opacity={opacity}

              className="transition-all duration-500"

            />

          );

        })}

      </svg>



      {/* Legend Overlay */}

      <div className="absolute bottom-4 right-4 bg-white/90 p-3 rounded-lg border border-slate-200 shadow-sm text-xs backdrop-blur-sm">

        <h4 className="font-semibold mb-2">{colorBy === 'cluster' ? 'Clusters' : 'Expression'}</h4>

        {colorBy === 'cluster' ? (

          <div className="space-y-1">

             <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></span> T_RM (siIEL)</div>

             <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-blue-500 mr-2"></span> Circulating (Spleen)</div>

             <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-slate-400 mr-2"></span> Effector</div>

          </div>

        ) : (

          <div className="flex items-center space-x-2">

            <span>Low</span>

            <div className="w-24 h-2 bg-gradient-to-r from-slate-200 via-blue-200 to-red-500 rounded-full"></div>

            <span>High</span>

          </div>

        )}

      </div>

    </div>

  );

};



const VolcanoPlot = ({ data }) => {

  return (

    <div className="w-full h-[500px]">

      <ResponsiveContainer width="100%" height="100%">

        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>

          <CartesianGrid strokeDasharray="3 3" />

          <XAxis type="number" dataKey="log2FC" name="Log2 Fold Change" label={{ value: 'Log2 Fold Change (siIEL / Spleen)', position: 'bottom', offset: 0 }} />

          <YAxis type="number" dataKey="pval" name="-Log10 P-value" label={{ value: '-Log10 P-value', angle: -90, position: 'insideLeft' }} />

          <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ active, payload }) => {

            if (active && payload && payload.length) {

              const d = payload[0].payload;

              return (

                <div className="bg-white p-2 border border-slate-200 shadow-md rounded text-xs">

                  <p className="font-bold italic">{d.gene}</p>

                  <p>Log2FC: {d.log2FC}</p>

                  <p>P-val score: {d.pval}</p>

                </div>

              );

            }

            return null;

          }}/>

          <ReferenceLine x={0} stroke="#94a3b8" />

          <ReferenceLine y={10} stroke="#94a3b8" strokeDasharray="3 3" />

          <Scatter name="Genes" data={data} fill="#8884d8">

            {data.map((entry, index) => {

               let fill = '#94a3b8'; // ns

               if (entry.type === 'up') fill = '#ef4444'; // Upregulated in siIEL

               if (entry.type === 'down') fill = '#3b82f6'; // Upregulated in Spleen

               return <Cell key={`cell-${index}`} fill={fill} />;

            })}

          </Scatter>

          {/* Labels for specific genes */}

          {data.filter(d => Math.abs(d.log2FC) > 3).map((d, i) => (

             <text key={i} x={d.log2FC * 40 + 200} y={400 - d.pval * 5} dy={-10} textAnchor="middle" fontSize={10} fontWeight="bold">

               {d.gene}

             </text>

          ))}

        </ScatterChart>

      </ResponsiveContainer>

      <div className="flex justify-center space-x-6 text-sm mt-2">

         <div className="flex items-center"><span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span> Up in siIEL</div>

         <div className="flex items-center"><span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span> Up in Spleen</div>

      </div>

    </div>

  );

};



const NetworkPlot = ({ nodes }) => {

  return (

    <div className="w-full h-full flex flex-col items-center justify-center p-8">

      <div className="relative w-full max-w-lg aspect-square border border-slate-100 rounded-full bg-slate-50/30">

        <svg className="w-full h-full overflow-visible">

          {/* Edges */}

          {nodes.slice(1).map((node, i) => (

            <line 

              key={i}

              x1="50%" y1="50%"

              x2={`${(node.x / 400) * 100}%`} y2={`${(node.y / 400) * 100}%`}

              stroke="#cbd5e1"

              strokeWidth="2"

            />

          ))}

          

          {/* Nodes */}

          {nodes.map((node) => (

            <g key={node.id} transform={`translate(${node.type === 'hub' ? 250 : node.x * 1.25}, ${node.type === 'hub' ? 250 : node.y * 1.25})`}>

              <circle 

                r={node.type === 'hub' ? 25 : 15} 

                fill={node.type === 'hub' ? '#3b82f6' : '#fff'}

                stroke={node.type === 'hub' ? '#2563eb' : '#64748b'}

                strokeWidth={2}

                className="shadow-sm"

              />

              <text 

                dy={node.type === 'hub' ? 5 : 4} 

                textAnchor="middle" 

                fill={node.type === 'hub' ? '#fff' : '#334155'}

                fontSize={node.type === 'hub' ? 12 : 10}

                fontWeight="bold"

                fontStyle="italic"

              >

                {node.id}

              </text>

            </g>

          ))}

        </svg>

      </div>

      <p className="mt-4 text-sm text-slate-500 text-center max-w-md">

        <strong>Combined Module 15:</strong> Core tissue-resident memory program regulators centered around <em>Nr4a2</em>.

      </p>

    </div>

  );

};



// Simplified Violin/Bar hybrid for prototype

const ViolinPlot = ({ gene }) => {

  const data = [

    { name: 'Naive', val: gene === 'Cd69' ? 1 : 8 },

    { name: 'Day 4 TE', val: gene === 'Ezh2' ? 9 : 2 },

    { name: 'Day 7 MP', val: gene === 'Cd69' ? 2 : 4 },

    { name: 'Day 60 T_RM', val: gene === 'Cd69' ? 9.5 : 1 },

  ];



  return (

    <div className="w-full h-[500px] flex flex-col items-center justify-center">

       <h3 className="text-lg font-medium text-slate-700 mb-4">Expression of <span className="italic">{gene}</span> across groups</h3>

       <ResponsiveContainer width="90%" height="80%">

        <BarChart data={data}>

          <CartesianGrid strokeDasharray="3 3" vertical={false} />

          <XAxis dataKey="name" axisLine={false} tickLine={false} />

          <YAxis axisLine={false} tickLine={false} />

          <Tooltip cursor={{fill: 'transparent'}} />

          <Bar dataKey="val" fill="#8884d8" radius={[4, 4, 0, 0]} barSize={60}>

            {data.map((entry, index) => (

              <Cell key={`cell-${index}`} fill={entry.val > 5 ? '#10b981' : '#94a3b8'} />

            ))}

          </Bar>

        </BarChart>

      </ResponsiveContainer>

    </div>

  );

};



// 4. REQUEST PAGE

const RequestPage = () => (

  <div className="max-w-3xl mx-auto px-4 py-12">

    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">

      <div className="px-8 py-6 bg-slate-50 border-b border-slate-200">

        <h2 className="text-2xl font-bold text-slate-800">Submit a New Study</h2>

        <p className="text-slate-500 mt-1">Contribute to the EasySeq database. All submissions are curated.</p>

      </div>

      <div className="p-8 space-y-6">

        <div>

          <label className="block text-sm font-medium text-slate-700 mb-1">GEO Accession ID</label>

          <input type="text" placeholder="e.g. GSE123456" className="block w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border" />

        </div>

        

        <div className="grid grid-cols-2 gap-6">

          <div>

            <label className="block text-sm font-medium text-slate-700 mb-1">Platform</label>

            <select className="block w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border">

              <option>10x Genomics 3'</option>

              <option>10x Genomics 5'</option>

              <option>Smart-Seq2</option>

            </select>

          </div>

          <div>

            <label className="block text-sm font-medium text-slate-700 mb-1">Organism</label>

            <input type="text" placeholder="e.g. Mus musculus" className="block w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border" />

          </div>

        </div>



        <div>

          <label className="block text-sm font-medium text-slate-700 mb-1">Short Description</label>

          <textarea rows={4} className="block w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border" placeholder="Briefly describe tissue, condition, and main findings..."></textarea>

        </div>



        <button className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">

          Submit for Review

        </button>

      </div>

    </div>

  </div>

);



// --- MAIN APP ---



const App = () => {

  const [page, setPage] = useState('home'); // 'home', 'study', 'request'



  return (

    <div className="font-sans text-slate-900 bg-slate-50 min-h-screen">

      <Header setPage={setPage} />

      

      <main>

        {page === 'home' && <LandingPage setPage={setPage} />}

        {page === 'study' && <StudyDashboard setPage={setPage} />}

        {page === 'request' && <RequestPage />}

      </main>



      <footer className="bg-white border-t border-slate-200 mt-12 py-8">

        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">

          <p>&copy; 2024 EasySeq Platform. For research use only.</p>

        </div>

      </footer>

    </div>

  );

};



export default App;