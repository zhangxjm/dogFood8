"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text, Float } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { io, Socket } from "socket.io-client";
import SimplePeer from "simple-peer";
import AppLayout from "@/components/AppLayout";
import { useAuthStore, apiFetch } from "@/store/auth";
import { useParams, useRouter } from "next/navigation";
import { Mic, MicOff, Video, VideoOff, Monitor, MonitorOff, Hand, MessageSquare, Users, Settings, LogOut, ChevronDown, ChevronUp, X, Send, Move } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Participant {
  id: string;
  name: string;
  role: string;
  avatar: string;
  muted: boolean;
  videoOn: boolean;
  position?: { x: number; y: number; z: number };
  gesture?: string;
  stream?: MediaStream;
  peer?: SimplePeer.Instance;
}

interface ChatMsg {
  id: string;
  name: string;
  avatar: string;
  text: string;
  time: number;
}

function ClassroomScene({ participants, localPosition, setLocalPosition }: any) {
  const groupRef = useRef<THREE.Group>(null);
  const keys = useRef({ w: false, a: false, s: false, d: false });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d"].includes(k)) keys.current[k as any] = e.type === "keydown";
    };
    window.addEventListener("keydown", handler);
    window.addEventListener("keyup", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      window.removeEventListener("keyup", handler);
    };
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const speed = 5;
    let moved = false;
    if (keys.current.w) { groupRef.current.position.z -= speed * delta; moved = true; }
    if (keys.current.s) { groupRef.current.position.z += speed * delta; moved = true; }
    if (keys.current.a) { groupRef.current.position.x -= speed * delta; moved = true; }
    if (keys.current.d) { groupRef.current.position.x += speed * delta; moved = true; }
    groupRef.current.position.x = Math.max(-10, Math.min(10, groupRef.current.position.x));
    groupRef.current.position.z = Math.max(-8, Math.min(8, groupRef.current.position.z));
    if (moved) {
      setLocalPosition({
        x: groupRef.current.position.x,
        y: 0,
        z: groupRef.current.position.z
      });
    }
  });

  const seats = [];
  for (let row = 0; row < 4; row++) {
    for (let col = -2; col <= 2; col++) {
      seats.push({ x: col * 2.5, z: row * 2.5 + 2 });
    }
  }

  return (
    <group>
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 8, 0]} intensity={1} color="#00F0FF" distance={20} />
      <pointLight position={[-8, 5, -5]} intensity={0.6} color="#8B5CF6" distance={25} />
      <pointLight position={[8, 5, -5]} intensity={0.6} color="#8B5CF6" distance={25} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[30, 25]} />
        <meshStandardMaterial color="#0A1628" roughness={0.8} />
      </mesh>

      <gridHelper args={[30, 30, "#00F0FF33", "#00F0FF11"]} position={[0, 0.001, 0]} />

      <mesh position={[0, 2.5, -10]}>
        <boxGeometry args={[12, 3, 0.3]} />
        <meshStandardMaterial color="#1E293B" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.5, -9.8]}>
        <boxGeometry args={[11, 2.7, 0.05]} />
        <meshStandardMaterial color="#0A1628" emissive="#00F0FF" emissiveIntensity={0.08} />
      </mesh>
      <Text position={[0, 2.5, -9.6]} fontSize={0.5} color="#00F0FF" anchorX="center" anchorY="middle">
        沉浸式虚拟课堂
      </Text>

      <mesh position={[0, 0.5, -7]}>
        <boxGeometry args={[3, 0.1, 1.5]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>

      {seats.map((seat, i) => (
        <group key={i} position={[seat.x, 0, seat.z]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.8, 0.8, 0.05]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh position={[0, 0.4, -0.35]}>
            <boxGeometry args={[0.8, 0.05, 0.4]} />
            <meshStandardMaterial color="#00F0FF" emissive="#00F0FF" emissiveIntensity={0.15} />
          </mesh>
          <mesh position={[0, 0.2, 0.4]}>
            <cylinderGeometry args={[0.05, 0.08, 0.8, 8]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        </group>
      ))}

      {participants.filter((p: Participant) => p.position).map((p: Participant) => (
        <Float key={p.id} speed={2} rotationIntensity={0.2} floatIntensity={0.3}
          position={[p.position!.x, 1.2, p.position!.z]}>
          <mesh>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color={p.id === "local" ? "#00F0FF" : "#8B5CF6"} emissive={p.id === "local" ? "#00F0FF" : "#8B5CF6"} emissiveIntensity={0.3} />
          </mesh>
          <Text position={[0, 0.5, 0]} fontSize={0.2} color="#fff" anchorX="center">
            {p.name}
          </Text>
          {p.gesture === "raise_hand" && (
            <Text position={[0, 0.9, 0]} fontSize={0.3} color="#FFD700" anchorX="center">
              ✋
            </Text>
          )}
        </Float>
      ))}

      <group ref={groupRef} position={[localPosition.x, 0, localPosition.z]}>
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshStandardMaterial color="#00F0FF" emissive="#00F0FF" emissiveIntensity={0.5} />
        </mesh>
      </group>

      <EffectComposer>
        <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={0.8} />
      </EffectComposer>
    </group>
  );
}

export default function ClassroomPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const courseId = params?.id ? parseInt(params.id as string) : 1;

  const [socket, setSocket] = useState<Socket | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [muted, setMuted] = useState(false);
  const [videoOn, setVideoOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(true);
  const [showParticipants, setShowParticipants] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [localPosition, setLocalPosition] = useState({ x: 0, y: 0, z: 5 });
  const [course, setCourse] = useState<any>(null);
  const [joined, setJoined] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const peersRef = useRef<Record<string, SimplePeer.Instance>>({});

  const courseInfo = course || { title: "元宇宙物理学导论", teacher_name: "张老师" };

  useEffect(() => {
    loadCourse();
  }, [courseId]);

  useEffect(() => {
    if (!user || !joined) return;
    initMedia();
    return () => {
      if (localStream) localStream.getTracks().forEach(t => t.stop());
      Object.values(peersRef.current).forEach(p => p.destroy());
      if (socket) socket.disconnect();
    };
  }, [user, joined]);

  const loadCourse = async () => {
    const res = await apiFetch(`/api/courses/${courseId}`);
    setCourse(res.course);
  };

  const initMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true, video: { width: 640, height: 480 }
      });
      setLocalStream(stream);
      connectSignaling(stream);
    } catch (e) {
      console.error("Media error:", e);
      alert("请允许访问摄像头和麦克风");
    }
  };

  const connectSignaling = (stream: MediaStream) => {
    const s = io("http://localhost:3001", { transports: ["websocket"] });
    setSocket(s);

    s.on("connect", () => {
      s.emit("join_room", {
        roomId: `class_${courseId}`,
        name: user!.name,
        role: user!.role,
        avatar: user!.avatar
      });
    });

    s.on("room_state", (data: { participants: Participant[]; count: number }) => {
      const others = data.participants.filter(p => p.id !== s.id);
      setParticipants([{ id: "local", name: user!.name, role: user!.role, avatar: user!.avatar, muted, videoOn, position: localPosition }, ...others]);
      others.forEach(p => {
        if (!peersRef.current[p.id]) createPeer(p.id, stream, s, true);
      });
    });

    s.on("user_joined", (u: Participant) => {
      createPeer(u.id, stream, s, false);
    });

    s.on("user_left", (data: { id: string }) => {
      if (peersRef.current[data.id]) {
        peersRef.current[data.id].destroy();
        delete peersRef.current[data.id];
      }
      setParticipants(prev => prev.filter(p => p.id !== data.id));
    });

    s.on("offer", async (data: { from: string; offer: any }) => {
      if (!peersRef.current[data.from]) {
        const peer = createPeer(data.from, stream, s, false);
        await peer.signal(data.offer);
      }
    });

    s.on("answer", (data: { from: string; answer: any }) => {
      peersRef.current[data.from]?.signal(data.answer);
    });

    s.on("ice_candidate", (data: { from: string; candidate: any }) => {
      peersRef.current[data.from]?.signal(data.candidate);
    });

    s.on("chat_message", (msg: ChatMsg) => {
      setChatMessages(prev => [...prev, msg]);
    });

    s.on("hand_raised", (data: any) => {
      setParticipants(prev => prev.map(p => p.id === data.id ? { ...p, gesture: "raise_hand" } : p));
      setTimeout(() => {
        setParticipants(prev => prev.map(p => p.id === data.id ? { ...p, gesture: undefined } : p));
      }, 5000);
    });

    s.on("user_mute_changed", (data: { id: string; muted: boolean }) => {
      setParticipants(prev => prev.map(p => p.id === data.id ? { ...p, muted: data.muted } : p));
    });

    s.on("user_video_changed", (data: { id: string; videoOn: boolean }) => {
      setParticipants(prev => prev.map(p => p.id === data.id ? { ...p, videoOn: data.videoOn } : p));
    });

    s.on("user_position", (data: { id: string; position: any }) => {
      setParticipants(prev => prev.map(p => p.id === data.id ? { ...p, position: data.position } : p));
    });
  };

  const createPeer = (peerId: string, stream: MediaStream, s: Socket, initiator: boolean) => {
    const peer = new SimplePeer({
      initiator, stream, trickle: false,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] }
    });
    peersRef.current[peerId] = peer;

    peer.on("signal", (data: any) => {
      if (data.type === "offer") s.emit("offer", { to: peerId, offer: data });
      else if (data.type === "answer") s.emit("answer", { to: peerId, answer: data });
      else s.emit("ice_candidate", { to: peerId, candidate: data });
    });

    peer.on("stream", (remoteStream: MediaStream) => {
      setParticipants(prev => prev.map(p => p.id === peerId ? { ...p, stream: remoteStream } : p));
    });

    peer.on("error", (err: any) => console.error("Peer error:", err));
    return peer;
  };

  useEffect(() => {
    if (socket) socket.emit("toggle_mute", muted);
  }, [muted, socket]);

  useEffect(() => {
    if (socket) socket.emit("toggle_video", videoOn);
    if (localStream) {
      localStream.getVideoTracks().forEach(t => t.enabled = videoOn);
    }
  }, [videoOn, socket]);

  useEffect(() => {
    if (socket) socket.emit("update_position", localPosition);
  }, [localPosition, socket]);

  const toggleMute = () => {
    if (localStream) localStream.getAudioTracks().forEach(t => t.enabled = muted);
    setMuted(!muted);
  };

  const toggleVideo = () => {
    setVideoOn(!videoOn);
  };

  const toggleScreenShare = async () => {
    if (!screenSharing) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        if (localStream && socket) {
          const videoTrack = stream.getVideoTracks()[0];
          localStream.getVideoTracks().forEach(t => t.stop());
          localStream.removeTrack(localStream.getVideoTracks()[0]);
          localStream.addTrack(videoTrack);
          Object.values(peersRef.current).forEach(peer => {
            peer.replaceTrack(localStream.getVideoTracks()[0], localStream.getVideoTracks()[0], localStream);
          });
          socket.emit("screen_share_start");
          setScreenSharing(true);
          videoTrack.onended = () => toggleScreenShare();
        }
      } catch (e) { console.error(e); }
    } else {
      if (socket) socket.emit("screen_share_end");
      setScreenSharing(false);
      initMedia();
    }
  };

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !socket) return;
    socket.emit("chat_message", { text: chatInput });
    setChatInput("");
  };

  const raiseHand = () => {
    if (!socket) return;
    socket.emit("raise_hand");
    setHandRaised(true);
    setTimeout(() => setHandRaised(false), 5000);
  };

  if (!joined) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto pt-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-strong p-10 text-center glow-border"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-cyber to-nebula flex items-center justify-center text-5xl">
              🌌
            </div>
            <h1 className="text-3xl font-bold text-gradient mb-2">{courseInfo.title}</h1>
            <p className="text-slate-400 mb-6">讲师：{courseInfo.teacher_name}</p>
            <div className="glass-panel p-5 mb-8 text-left space-y-2">
              <h3 className="font-semibold text-cyber mb-3">📋 课前准备</h3>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <span className="text-aurora">✓</span>
                <span>系统将请求摄像头和麦克风权限</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <span className="text-aurora">✓</span>
                <span>使用 WASD 键在虚拟教室中移动</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <span className="text-aurora">✓</span>
                <span>可随时开关音视频和屏幕共享</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <span className="text-aurora">✓</span>
                <span>举手、聊天等互动功能将实时同步</span>
              </div>
            </div>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setJoined(true)} className="btn-primary text-lg px-10 py-4">
                进入虚拟课堂
              </button>
              <button onClick={() => router.push("/")} className="btn-secondary text-lg px-10 py-4">
                返回大厅
              </button>
            </div>
          </motion.div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="fixed inset-0 z-0 ml-60 bg-deepspace">
        <Canvas camera={{ position: [0, 5, 10], fov: 60 }} shadows gl={{ antialias: true }}>
          <color attach="background" args={["#0A1628"]} />
          <fog attach="fog" args={["#0A1628", 15, 40]} />
          <ClassroomScene
            participants={participants}
            localPosition={localPosition}
            setLocalPosition={setLocalPosition}
          />
          <OrbitControls makeDefault enablePan={false} minDistance={3} maxDistance={20} maxPolarAngle={Math.PI / 2.2} />
        </Canvas>

        <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10 pointer-events-none">
          <div className="glass-strong px-5 py-3 pointer-events-auto">
            <h2 className="font-bold text-lg">{courseInfo.title}</h2>
            <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
              <Users size={12} />
              {participants.length} 人在线
            </p>
          </div>
          <div className="flex gap-2 pointer-events-auto">
            <div className="glass-panel px-3 py-1.5 text-xs text-cyber flex items-center gap-1">
              <Move size={12} /> WASD 移动 / 鼠标拖拽视角
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showParticipants && (
            <motion.div
              initial={{ x: 350 }}
              animate={{ x: 0 }}
              exit={{ x: 350 }}
              className="absolute top-4 right-4 w-72 glass-strong max-h-[calc(100vh-160px)] overflow-hidden flex flex-col z-10"
            >
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-semibold flex items-center gap-2">
                  <Users size={16} className="text-cyber" />
                  参与者 ({participants.length})
                </h3>
                <button onClick={() => setShowParticipants(false)} className="text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
                {participants.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5">
                    <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-nebula to-cyber flex items-center justify-center shrink-0">
                      {p.videoOn && p.stream && p.id !== "local" ? (
                        <video
                          ref={el => { videoRefs.current[p.id] = el; if (el && p.stream) el.srcObject = p.stream; }}
                          autoPlay playsInline muted className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-lg">{p.avatar}</span>
                      )}
                      {!p.muted ? (
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-aurora rounded-full flex items-center justify-center">
                          <Mic size={8} className="text-white" />
                        </div>
                      ) : (
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                          <MicOff size={8} className="text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{p.name}{p.id === "local" && " (你)"}</div>
                      <div className="text-xs text-slate-500">
                        {p.role === "teacher" ? "教师" : p.role === "admin" ? "管理员" : "学生"}
                        {p.gesture === "raise_hand" && " · ✋ 举手中"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showChat && (
            <motion.div
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              className="absolute bottom-24 right-4 w-80 glass-strong flex flex-col z-10 max-h-96"
            >
              <div className="p-3 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-semibold flex items-center gap-2 text-sm">
                  <MessageSquare size={16} className="text-cyber" />
                  课堂聊天
                </h3>
                <button onClick={() => setShowChat(false)} className="text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin max-h-56">
                {chatMessages.map((msg, i) => (
                  <div key={i} className="flex gap-2 text-sm">
                    <span className="shrink-0">{msg.avatar}</span>
                    <div>
                      <span className="text-cyber font-medium">{msg.name}</span>
                      <span className="text-slate-500 text-xs ml-2">
                        {new Date(msg.time).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <p className="text-slate-300 mt-0.5">{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={sendChat} className="p-3 border-t border-white/5 flex gap-2">
                <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                  placeholder="发送消息..." className="input-field !py-2 !text-sm" />
                <button type="submit" className="btn-primary !px-3 !py-2">
                  <Send size={16} />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3">
          <button onClick={toggleMute}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              muted ? "bg-red-500 hover:bg-red-600" : "bg-white/10 hover:bg-white/20"
            }`}>
            {muted ? <MicOff size={22} /> : <Mic size={22} />}
          </button>
          <button onClick={toggleVideo}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              !videoOn ? "bg-red-500 hover:bg-red-600" : "bg-white/10 hover:bg-white/20"
            }`}>
            {!videoOn ? <VideoOff size={22} /> : <Video size={22} />}
          </button>
          <button onClick={toggleScreenShare}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              screenSharing ? "bg-cyber text-deepspace" : "bg-white/10 hover:bg-white/20"
            }`}>
            {screenSharing ? <MonitorOff size={22} /> : <Monitor size={22} />}
          </button>
          <button onClick={raiseHand}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              handRaised ? "bg-yellow-500 text-deepspace animate-pulse" : "bg-white/10 hover:bg-white/20"
            }`}>
            <Hand size={22} />
          </button>
          <div className="w-px h-8 bg-white/10" />
          <button onClick={() => setShowParticipants(!showParticipants)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              showParticipants ? "bg-cyber/30 text-cyber border border-cyber/50" : "bg-white/10 hover:bg-white/20"
            }`}>
            <Users size={22} />
          </button>
          <button onClick={() => setShowChat(!showChat)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              showChat ? "bg-cyber/30 text-cyber border border-cyber/50" : "bg-white/10 hover:bg-white/20"
            }`}>
            <MessageSquare size={22} />
          </button>
          <div className="w-px h-8 bg-white/10" />
          <button onClick={() => router.push("/")}
            className="w-12 h-12 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center">
            <LogOut size={22} />
          </button>
        </div>

        {localStream && (
          <div className="absolute bottom-24 left-4 w-48 h-36 glass-strong overflow-hidden rounded-xl z-10">
            <video ref={el => { if (el) el.srcObject = localStream; }}
              autoPlay playsInline muted className="w-full h-full object-cover" style={{ transform: "scaleX(-1)" }} />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
              <p className="text-xs">{user?.name} (你)</p>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
