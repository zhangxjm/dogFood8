"use client";

import AppLayout from "@/components/AppLayout";
import { useAuthStore, apiFetch } from "@/store/auth";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { Pencil, Eraser, Square, Circle, Type, RotateCcw, Download, Trash2, Palette, Box, FlaskConical, Calculator, Globe, ChevronRight } from "lucide-react";

function AtomModel() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5;
      groupRef.current.children.forEach((c, i) => {
        if (i > 0) c.rotation.y += delta * (1 + i * 0.5);
      });
    }
  });
  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color="#FF6B6B" emissive="#FF6B6B" emissiveIntensity={0.5} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[i * 1.04, i * 2.09, 0]}>
          <mesh position={[1.8, 0, 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color="#00F0FF" emissive="#00F0FF" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function EarthModel() {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.2;
  });
  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1.2, 64, 64]} />
      <meshStandardMaterial color="#1E88E5" emissive="#1E88E5" emissiveIntensity={0.2} />
      <meshStandardMaterial color="#4CAF50" emissive="#4CAF50" emissiveIntensity={0.1} />
    </mesh>
  );
}

export default function ToolsPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [activeTool, setActiveTool] = useState<string>("whiteboard");
  const [tools, setTools] = useState<any[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#00F0FF");
  const [brushSize, setBrushSize] = useState(4);
  const [toolMode, setToolMode] = useState<"pencil" | "eraser" | "line" | "rect" | "circle">("pencil");
  const [history, setHistory] = useState<ImageData[]>([]);
  const lastPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    loadTools();
    initCanvas();
  }, [activeTool]);

  const loadTools = async () => {
    const res = await apiFetch("/api/tools");
    setTools(res.tools || []);
  };

  const initCanvas = () => {
    if (activeTool !== "whiteboard" || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#0A1628";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    saveHistory();
  };

  const saveHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    setHistory(prev => [...prev.slice(-10), ctx.getImageData(0, 0, canvas.width, canvas.height)]);
  };

  const undo = () => {
    if (history.length < 2 || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d")!;
    const prev = history[history.length - 2];
    ctx.putImageData(prev, 0, 0);
    setHistory(prev => prev.slice(0, -1));
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d")!;
    ctx.fillStyle = "#0A1628";
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    saveHistory();
  };

  const downloadCanvas = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = "whiteboard.png";
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  const getCanvasPos = (e: React.MouseEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent) => {
    setIsDrawing(true);
    lastPos.current = getCanvasPos(e);
    if (toolMode === "pencil" || toolMode === "eraser") {
      const ctx = canvasRef.current!.getContext("2d")!;
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
    }
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d")!;
    const pos = getCanvasPos(e);
    ctx.strokeStyle = toolMode === "eraser" ? "#0A1628" : color;
    ctx.lineWidth = toolMode === "eraser" ? brushSize * 4 : brushSize;
    if (toolMode === "pencil" || toolMode === "eraser") {
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
    lastPos.current = pos;
  };

  const endDraw = () => {
    if (isDrawing) saveHistory();
    setIsDrawing(false);
  };

  const toolsList = [
    { id: "whiteboard", name: "电子白板", icon: Pencil, desc: "协作绘图与标注" },
    { id: "atom", name: "3D原子模型", icon: Box, desc: "微观结构可视化" },
    { id: "chemistry", name: "化学实验台", icon: FlaskConical, desc: "虚拟实验模拟" },
    { id: "geography", name: "地理沙盘", icon: Globe, desc: "地球与地形探索" },
    { id: "math", name: "数学图形器", icon: Calculator, desc: "函数图形计算" }
  ];

  const colors = ["#00F0FF", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444", "#FFFFFF"];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gradient">虚拟教具中心</h1>
            <p className="text-slate-400 mt-1">丰富的教学工具，让课堂更加生动</p>
          </div>
          <button onClick={() => router.push("/classroom/1")} className="btn-primary">
            进入课堂使用教具
          </button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-3 space-y-3">
            {toolsList.map((t) => {
              const Icon = t.icon;
              return (
                <motion.div key={t.id}
                  onClick={() => setActiveTool(t.id)}
                  whileHover={{ scale: 1.02 }}
                  className={`glass-panel p-5 cursor-pointer transition-all ${
                    activeTool === t.id ? "glow-border bg-gradient-to-br from-cyber/10 to-nebula/10" : ""
                  }`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      activeTool === t.id ? "bg-cyber/20 text-cyber" : "bg-white/5 text-slate-400"
                    }`}>
                      <Icon size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{t.name}</h3>
                      <p className="text-xs text-slate-500">{t.desc}</p>
                    </div>
                    <ChevronRight size={18} className="text-slate-500" />
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="col-span-9">
            <motion.div
              key={activeTool}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-strong p-6 min-h-[600px]"
            >
              {activeTool === "whiteboard" && (
                <div className="h-full flex flex-col">
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10 flex-wrap">
                    <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
                      {[
                        { mode: "pencil", icon: Pencil },
                        { mode: "eraser", icon: Eraser },
                        { mode: "rect", icon: Square },
                        { mode: "circle", icon: Circle }
                      ].map(({ mode, icon: Icon }) => (
                        <button key={mode} onClick={() => setToolMode(mode as any)}
                          className={`p-2 rounded-md transition-all ${
                            toolMode === mode ? "bg-cyber/20 text-cyber" : "text-slate-400 hover:text-white"
                          }`}>
                          <Icon size={18} />
                        </button>
                      ))}
                    </div>
                    <div className="w-px h-8 bg-white/10" />
                    <div className="flex items-center gap-2">
                      <Palette size={18} className="text-slate-400" />
                      {colors.map((c) => (
                        <button key={c} onClick={() => setColor(c)}
                          className={`w-7 h-7 rounded-full transition-all ${
                            color === c ? "ring-2 ring-white ring-offset-2 ring-offset-deepspace scale-110" : ""
                          }`} style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    <div className="w-px h-8 bg-white/10" />
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <span>粗细</span>
                      <input type="range" min="1" max="20" value={brushSize}
                        onChange={e => setBrushSize(parseInt(e.target.value))}
                        className="w-20 accent-cyber" />
                    </div>
                    <div className="flex-1" />
                    <div className="flex items-center gap-1">
                      <button onClick={undo} className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-white" title="撤销">
                        <RotateCcw size={18} />
                      </button>
                      <button onClick={downloadCanvas} className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-white" title="下载">
                        <Download size={18} />
                      </button>
                      <button onClick={clearCanvas} className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-red-400" title="清空">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <canvas
                    ref={canvasRef}
                    onMouseDown={startDraw}
                    onMouseMove={draw}
                    onMouseUp={endDraw}
                    onMouseLeave={endDraw}
                    className="flex-1 w-full rounded-xl cursor-crosshair border border-white/10"
                    style={{ minHeight: "500px" }}
                  />
                </div>
              )}

              {activeTool === "atom" && (
                <div className="h-full flex flex-col">
                  <div className="mb-4">
                    <h2 className="text-xl font-bold mb-2">3D 原子结构模型</h2>
                    <p className="text-slate-400 text-sm">探索原子核与电子的运动轨迹，使用鼠标拖拽旋转视角</p>
                  </div>
                  <div className="flex-1 rounded-xl overflow-hidden border border-white/10" style={{ minHeight: "500px" }}>
                    <Canvas camera={{ position: [0, 0, 6] }}>
                      <color attach="background" args={["#0A1628"]} />
                      <ambientLight intensity={0.4} />
                      <pointLight position={[5, 5, 5]} intensity={1} color="#00F0FF" />
                      <pointLight position={[-5, -5, -5]} intensity={0.5} color="#8B5CF6" />
                      <Float speed={2} floatIntensity={0.5}>
                        <AtomModel />
                      </Float>
                      <OrbitControls enablePan={false} minDistance={3} maxDistance={15} />
                      <EffectComposer>
                        <Bloom luminanceThreshold={0.2} intensity={1} />
                      </EffectComposer>
                    </Canvas>
                  </div>
                </div>
              )}

              {activeTool === "chemistry" && (
                <div className="h-full flex flex-col">
                  <div className="mb-4">
                    <h2 className="text-xl font-bold mb-2">虚拟化学实验台</h2>
                    <p className="text-slate-400 text-sm">安全的虚拟化学实验环境，点击元素进行组合</p>
                  </div>
                  <div className="flex-1 grid grid-cols-4 gap-4">
                    {["H", "O", "C", "N", "Na", "Cl", "Fe", "Cu"].map((el, i) => (
                      <motion.div key={el}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="glass-panel p-6 flex flex-col items-center justify-center cursor-pointer hover:border-cyber/30 transition-all"
                      >
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-nebula/40 to-cyber/40 flex items-center justify-center text-4xl font-bold mb-3 glow-border">
                          {el}
                        </div>
                        <p className="font-semibold">{el} - {["氢", "氧", "碳", "氮", "钠", "氯", "铁", "铜"][i]}</p>
                        <p className="text-xs text-slate-500 mt-1">原子序数 {[1, 8, 6, 7, 11, 17, 26, 29][i]}</p>
                      </motion.div>
                    ))}
                    <div className="col-span-4 glass-panel p-6">
                      <h3 className="font-semibold mb-3 text-cyber">💡 实验提示</h3>
                      <p className="text-slate-300 text-sm leading-relaxed">
                        H₂ + O₂ → H₂O (水) · C + O₂ → CO₂ (二氧化碳) · Na + Cl → NaCl (食盐)
                        <br />
                        点击元素可查看详细属性，拖拽组合可模拟化学反应
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTool === "geography" && (
                <div className="h-full flex flex-col">
                  <div className="mb-4">
                    <h2 className="text-xl font-bold mb-2">地球沙盘模型</h2>
                    <p className="text-slate-400 text-sm">探索地球的自转、昼夜变化与季节更替</p>
                  </div>
                  <div className="flex-1 rounded-xl overflow-hidden border border-white/10" style={{ minHeight: "500px" }}>
                    <Canvas camera={{ position: [0, 0, 5] }}>
                      <color attach="background" args={["#0A1628"]} />
                      <ambientLight intensity={0.3} />
                      <pointLight position={[8, 2, 4]} intensity={2} color="#FFD700" />
                      <Float speed={1} floatIntensity={0.3}>
                        <EarthModel />
                      </Float>
                      <OrbitControls enablePan={false} minDistance={3} maxDistance={10} />
                      <EffectComposer>
                        <Bloom luminanceThreshold={0.3} intensity={0.8} />
                      </EffectComposer>
                    </Canvas>
                  </div>
                </div>
              )}

              {activeTool === "math" && (
                <div className="h-full flex flex-col">
                  <div className="mb-4">
                    <h2 className="text-xl font-bold mb-2">数学图形计算器</h2>
                    <p className="text-slate-400 text-sm">绘制函数图像，探索数学之美</p>
                  </div>
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <div className="space-y-4">
                      <div className="glass-panel p-4">
                        <label className="text-sm text-slate-400 block mb-2">函数表达式</label>
                        <input defaultValue="sin(x) * x" className="input-field font-mono" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="glass-panel p-4">
                          <label className="text-sm text-slate-400 block mb-2">X 范围</label>
                          <div className="flex gap-2">
                            <input defaultValue="-10" className="input-field text-center" />
                            <input defaultValue="10" className="input-field text-center" />
                          </div>
                        </div>
                        <div className="glass-panel p-4">
                          <label className="text-sm text-slate-400 block mb-2">Y 范围</label>
                          <div className="flex gap-2">
                            <input defaultValue="-10" className="input-field text-center" />
                            <input defaultValue="10" className="input-field text-center" />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-slate-400">常用函数</p>
                        <div className="flex flex-wrap gap-2">
                          {["sin(x)", "cos(x)", "tan(x)", "x^2", "x^3", "1/x", "log(x)", "sqrt(x)"].map(f => (
                            <button key={f} className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-cyber/20 text-sm font-mono transition-all">
                              y = {f}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button className="btn-primary w-full">绘制图形</button>
                    </div>
                    <div className="glass-panel p-4 flex items-center justify-center bg-gradient-to-br from-deepspace to-darkgray rounded-xl border border-white/10">
                      <div className="text-center">
                        <div className="text-8xl mb-4">📈</div>
                        <p className="text-slate-400">函数图像将在此显示</p>
                        <p className="text-xs text-slate-500 mt-2">支持 2D/3D 图形切换</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
