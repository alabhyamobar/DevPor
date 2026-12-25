import React, { useState, useEffect, useRef, useCallback } from "react";
import { Play, RotateCcw, Trophy, Volume2, VolumeX, Gamepad2 } from "lucide-react";
import { toggleGlobalMute, subscribeAudioState } from "../utils/soothingAudio";

const BIRD_X = 60;
const BIRD_RADIUS = 12;
const PIPE_WIDTH = 50;
const PIPE_GAP = 125;
const PIPE_SPEED = 2.5;

const FlappyBirdGame = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState("START");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem("flappy_high_score") || "0", 10);
  });
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const unsub = subscribeAudioState((muted) => setIsMuted(muted));
    return () => unsub();
  }, []);

  const gameRef = useRef({
    birdY: 180,
    velocity: 0,
    gravity: 0.45,
    jump: -7.5,
    pipes: [],
    frame: 0,
    score: 0,
    animId: null,
  });

  const resetGame = useCallback(() => {
    gameRef.current = {
      birdY: 180,
      velocity: 0,
      gravity: 0.45,
      jump: -7.5,
      pipes: [],
      frame: 0,
      score: 0,
      animId: null,
    };
    setScore(0);
  }, []);

  const handleJump = useCallback(() => {
    if (gameState === "START" || gameState === "GAMEOVER") {
      resetGame();
      setGameState("PLAYING");
      gameRef.current.velocity = gameRef.current.jump;
    } else if (gameState === "PLAYING") {
      gameRef.current.velocity = gameRef.current.jump;
    }
  }, [gameState, resetGame]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        handleJump();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleJump]);

  useEffect(() => {
    if (gameState !== "PLAYING") return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const g = gameRef.current;

    const loop = () => {
      g.frame++;
      g.velocity += g.gravity;
      g.birdY += g.velocity;

      if (g.frame % 90 === 0) {
        const minTop = 40;
        const maxTop = canvas.height - PIPE_GAP - 60;
        const topHeight =
          Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;
        g.pipes.push({
          x: canvas.width,
          top: topHeight,
          passed: false,
        });
      }

      g.pipes.forEach((p) => {
        p.x -= PIPE_SPEED;

        if (!p.passed && p.x + PIPE_WIDTH < BIRD_X) {
          p.passed = true;
          g.score += 1;
          setScore(g.score);
          if (g.score > highScore) {
            setHighScore(g.score);
            localStorage.setItem("flappy_high_score", g.score.toString());
          }
        }
      });

      g.pipes = g.pipes.filter((p) => p.x + PIPE_WIDTH > 0);

      if (
        g.birdY + BIRD_RADIUS >= canvas.height - 20 ||
        g.birdY - BIRD_RADIUS <= 0
      ) {
        setGameState("GAMEOVER");
        return;
      }

      for (const p of g.pipes) {
        if (
          BIRD_X + BIRD_RADIUS > p.x &&
          BIRD_X - BIRD_RADIUS < p.x + PIPE_WIDTH
        ) {
          if (
            g.birdY - BIRD_RADIUS < p.top ||
            g.birdY + BIRD_RADIUS > p.top + PIPE_GAP
          ) {
            setGameState("GAMEOVER");
            return;
          }
        }
      }

      // Moe Obsidian-to-Crimson Anime Twilight Sky
      const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bgGrad.addColorStop(0, "#14141d");
      bgGrad.addColorStop(0.65, "#211624");
      bgGrad.addColorStop(1, "#331422");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle drifting sakura petals & starlight
      for (let i = 0; i < 24; i++) {
        const sx = (canvas.width - ((i * 41 + g.frame * 0.45) % canvas.width));
        const sy = (i * 53 + Math.sin(g.frame * 0.03 + i) * 10) % (canvas.height - 30);
        ctx.fillStyle = i % 3 === 0 ? "rgba(255, 133, 143, 0.55)" : "rgba(255, 255, 255, 0.35)";
        ctx.beginPath();
        ctx.ellipse(sx, sy, i % 3 === 0 ? 3 : 1.5, 1.5, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Coral-Crimson Moe Pillars
      g.pipes.forEach((p) => {
        const pipeGrad = ctx.createLinearGradient(p.x, 0, p.x + PIPE_WIDTH, 0);
        pipeGrad.addColorStop(0, "#c81d3d");
        pipeGrad.addColorStop(0.5, "#ff5e6c");
        pipeGrad.addColorStop(1, "#a61634");
        ctx.fillStyle = pipeGrad;
        ctx.fillRect(p.x, 0, PIPE_WIDTH, p.top);
        ctx.strokeStyle = "#ff858f";
        ctx.strokeRect(p.x, 0, PIPE_WIDTH, p.top);

        ctx.fillStyle = "#ff4d5a";
        ctx.fillRect(p.x - 3, p.top - 12, PIPE_WIDTH + 6, 12);

        const bottomY = p.top + PIPE_GAP;
        const bottomH = canvas.height - bottomY - 20;
        ctx.fillStyle = pipeGrad;
        ctx.fillRect(p.x, bottomY, PIPE_WIDTH, bottomH);
        ctx.strokeRect(p.x, bottomY, PIPE_WIDTH, bottomH);

        ctx.fillStyle = "#ff4d5a";
        ctx.fillRect(p.x - 3, bottomY, PIPE_WIDTH + 6, 12);
      });

      // Obsidian floor with glowing crimson trim
      ctx.fillStyle = "#181822";
      ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
      ctx.fillStyle = "#ff4d5a";
      ctx.fillRect(0, canvas.height - 20, canvas.width, 3);

      // Sakura-Cyan Anime Bird
      ctx.save();
      ctx.translate(BIRD_X, g.birdY);
      const angle = Math.min(
        Math.PI / 4,
        Math.max(-Math.PI / 4, g.velocity * 0.08),
      );
      ctx.rotate(angle);

      ctx.shadowColor = "#ff5e6c";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#ffd1dc";
      ctx.beginPath();
      ctx.arc(0, 0, BIRD_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(4, -3, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#14141d";
      ctx.beginPath();
      ctx.arc(5, -3, 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ff4757";
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(15, 3);
      ctx.lineTo(8, 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(-4, 2, 6, 3, Math.PI / 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px monospace";
      ctx.textAlign = "center";
      ctx.shadowColor = "#ff4d5a";
      ctx.shadowBlur = 8;
      ctx.fillText(g.score.toString(), canvas.width / 2, 40);

      g.animId = requestAnimationFrame(loop);
    };

    g.animId = requestAnimationFrame(loop);
    return () => {
      if (g.animId) cancelAnimationFrame(g.animId);
    };
  }, [gameState, highScore]);

  return (
    <div className="h-full w-full bg-[#14141d] text-slate-100 flex flex-col items-center justify-between p-4 font-mono select-none">
      {/* Moe Arcade Header */}
      <div className="w-full flex justify-between items-center bg-[#1c1c27] border border-white/10 px-4 py-2 rounded-xl text-xs md:text-sm shadow-md mb-3">
        <div className="flex items-center gap-2 text-[#ff6b78] font-bold">
          <Gamepad2 className="w-4 h-4 text-[#ff4d5a]" />
          <span>Flappy Moe v1.1</span>
          <span className="text-[9px] bg-[#ff4d5a]/15 border border-[#ff4d5a]/30 text-[#ff8a95] px-1.5 py-0.5 rounded-full">
            モエ
          </span>
        </div>
        <div className="flex items-center gap-4 text-slate-300">
          <span className="flex items-center gap-1 text-[#ff8a95]">
            <Trophy className="w-3.5 h-3.5 text-[#ff5e6c]" /> High: {highScore}
          </span>
          <button
            type="button"
            onClick={toggleGlobalMute}
            className="hover:text-[#ff5e6c] transition-colors cursor-pointer flex! items-center"
            title={isMuted ? "Unmute Global Audio" : "Mute Global Audio"}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-[#ff4757]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#38bdf8] animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {/* Game Stage */}
      <div
        className="relative w-full max-w-[380px] aspect-square max-h-[56dvh] rounded-2xl border border-[#ff4d5a]/40 overflow-hidden shadow-2xl bg-[#111118] cursor-pointer group touch-manipulation"
        onPointerDown={(e) => {
          if (e.target.closest("button")) return;
          handleJump();
        }}
      >
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-full h-full object-cover"
        />

        {gameState === "START" && (
          <div className="absolute inset-0 bg-[#14141d]/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#ff4d5a]/18 border border-[#ff4d5a]/50 flex items-center justify-center text-[#ff5e6c] shadow-lg shadow-[#ff4d5a]/20 animate-bounce">
              <Gamepad2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-white tracking-wider">
                FLAPPY <span className="text-[#ff4d5a]">MOE</span>
              </h2>
              <p className="text-[#ff8a95] text-xs mt-1">
                Tap screen or Press Spacebar to Jump
              </p>
            </div>
            <button
              type="button"
              onClick={handleJump}
              className="px-6 py-2.5 bg-gradient-to-r from-[#ff4757] to-[#ff5e6c] hover:brightness-110 text-white font-bold text-sm rounded-xl shadow-lg shadow-[#ff4d5a]/35 transition-all flex! items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" /> START GAME
            </button>
          </div>
        )}

        {gameState === "GAMEOVER" && (
          <div className="absolute inset-0 bg-[#14141d]/88 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4">
            <h2 className="text-3xl font-extrabold text-[#ff4d5a] tracking-wider">
              GAME OVER
            </h2>
            <div className="bg-[#1c1c27] border border-white/10 p-4 rounded-xl w-48 text-center space-y-2">
              <div className="text-xs text-slate-400">FINAL SCORE</div>
              <div className="text-3xl font-bold text-white">{score}</div>
              <div className="text-[11px] text-[#ff8a95] flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-[#ff5e6c]" /> Best: {highScore}
              </div>
            </div>
            <button
              type="button"
              onClick={handleJump}
              className="px-6 py-2.5 bg-[#ff4d5a] hover:bg-[#ff626e] text-white font-bold text-sm rounded-xl shadow-lg shadow-[#ff4d5a]/35 transition-all flex! items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> PLAY AGAIN
            </button>
          </div>
        )}
      </div>

      <div className="text-[11px] text-slate-400 text-center mt-3 font-mono">
        <span>Controls: Click / Spacebar / Up Arrow to Jump</span>
      </div>
    </div>
  );
};

export default FlappyBirdGame;
