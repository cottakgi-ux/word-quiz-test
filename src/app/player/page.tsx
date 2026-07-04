"use client";

import { useEffect, useMemo, useState } from "react";
import { onValue, ref } from "firebase/database";
import { topicLabels } from "@/data/words";
import { database } from "@/lib/firebase";
import { getTopPlayers } from "@/lib/ranking";
import { joinAsAnonymousPlayer, registerPlayer, updatePlayerScore } from "@/lib/gameService";
import { GameState, Player, WordItem } from "@/types/game";

export default function PlayerPage() {
  const [game, setGame] = useState<GameState | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [isJoining, setIsJoining] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [hasPlayedFanfare, setHasPlayedFanfare] = useState(false);

  useEffect(() => {
    async function joinGame() {
      try {
        const savedPlayerId = localStorage.getItem("wordFinderPlayerId");
        const savedPlayerName = localStorage.getItem("wordFinderPlayerName");

        if (savedPlayerId && savedPlayerName) {
          const restoredPlayer = await registerPlayer(savedPlayerId, savedPlayerName);
          setPlayer(restoredPlayer);
          setIsJoining(false);
          return;
        }

        const newPlayer = await joinAsAnonymousPlayer();
        localStorage.setItem("wordFinderPlayerId", newPlayer.id);
        localStorage.setItem("wordFinderPlayerName", newPlayer.name);
        setPlayer(newPlayer);
      } catch (error) {
        console.error(error);
        setFeedback("Firebase 연결 또는 권한 설정을 확인하세요.");
      } finally {
        setIsJoining(false);
      }
    }

    joinGame();
  }, []);

  useEffect(() => {
    const unsubscribe = onValue(ref(database, "game"), (snapshot) => {
      setGame(snapshot.val() as GameState | null);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (game?.status !== "ended" || hasPlayedFanfare) return;
    playSound("fanfare");
    setHasPlayedFanfare(true);
  }, [game?.status, hasPlayedFanfare]);

  useEffect(() => {
    if (game?.status === "playing") setHasPlayedFanfare(false);
  }, [game?.status]);

  const myScore = player && game?.players?.[player.id] ? game.players[player.id].score : player?.score ?? 0;
  const topPlayers = getTopPlayers(game?.players);
  const words = useMemo(() => Object.values(game?.words || {}), [game?.words]);

  function playSound(type: "correct" | "wrong" | "fanfare") {
    const audio = new Audio(`/sounds/${type}.mp3`);
    audio.play().catch(() => {
      // 효과음 파일이 없어도 게임은 계속 작동합니다.
    });
  }

  async function handleWordClick(word: WordItem) {
    if (!player || !game) return;

    if (game.status !== "playing") {
      setFeedback("게임이 시작되면 클릭할 수 있어요.");
      return;
    }

    const isCorrect = word.topic === game.currentTopic;
    await updatePlayerScore(player.id, isCorrect ? 1 : -1);

    if (isCorrect) {
      playSound("correct");
      setFeedback("정답! +1점");
    } else {
      playSound("wrong");
      setFeedback("오답! -1점");
    }

    window.setTimeout(() => setFeedback(""), 700);
  }

  async function handleJoinAsNewAnonymous() {
    if (game?.status === "playing") return;

    const newPlayer = await joinAsAnonymousPlayer();
    localStorage.setItem("wordFinderPlayerId", newPlayer.id);
    localStorage.setItem("wordFinderPlayerName", newPlayer.name);
    setPlayer(newPlayer);
    setFeedback(`${newPlayer.name}으로 새로 입장했습니다.`);
  }

  if (isJoining) {
    return (
      <main className="container" style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <p style={{ fontSize: 24, fontWeight: 900 }}>익명으로 입장하는 중...</p>
      </main>
    );
  }

  return (
    <main className="container">
      <header className="card" style={{ marginBottom: 20 }}>
        <div className="row between">
          <div>
            <h1 style={{ fontSize: 36, margin: "0 0 8px" }}>참가자 화면</h1>
            <p className="small">익명으로 자동 입장합니다.</p>
          </div>
          <button
            onClick={handleJoinAsNewAnonymous}
            disabled={game?.status === "playing"}
            className={`btn ${game?.status === "playing" ? "btn-gray" : "btn-dark"}`}
          >
            새 익명으로 입장
          </button>
        </div>

        <div className="grid grid-4" style={{ marginTop: 20 }}>
          <div className="stat"><p className="stat-label">내 이름</p><p className="stat-value">{player?.name}</p></div>
          <div className="stat"><p className="stat-label">현재 주제</p><p className="stat-value">{game ? topicLabels[game.currentTopic] : "-"}</p></div>
          <div className="stat"><p className="stat-label">내 점수</p><p className="stat-value">{myScore}점</p></div>
          <div className="stat"><p className="stat-label">남은 시간</p><p className="stat-value" style={{ color: game && game.timeLeft <= 10 ? "#dc2626" : "#0f172a" }}>{game ? `${game.timeLeft}초` : "-"}</p></div>
        </div>
      </header>

      {feedback && (
        <section className={`notice ${feedback.includes("정답") ? "correct" : feedback.includes("오답") ? "wrong" : "ended"}`} style={{ marginBottom: 20 }}>
          {feedback}
        </section>
      )}

      {game?.status === "ended" && (
        <section className="card ended" style={{ marginBottom: 20, textAlign: "center" }}>
          <h2 style={{ fontSize: 38, margin: "0 0 8px" }}>🎉 게임 종료! 🎉</h2>
          <p className="small" style={{ marginBottom: 24 }}>최종 TOP 3 순위입니다.</p>
          <div className="grid" style={{ maxWidth: 520, margin: "0 auto" }}>
            {topPlayers.length === 0 ? <p>아직 참가자 점수가 없습니다.</p> : topPlayers.map((rankPlayer, index) => (
              <div key={rankPlayer.id} className={`rank-item ${rankPlayer.id === player?.id ? "highlight" : ""}`}>
                <strong style={{ fontSize: 22 }}>
                  {index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"} {rankPlayer.name}
                  {rankPlayer.id === player?.id ? " (나)" : ""}
                </strong>
                <strong style={{ fontSize: 24 }}>{rankPlayer.score}점</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card" style={{ marginBottom: 20 }}>
        <h2>게임 상태</h2>
        {!game ? (
          <p>아직 게임이 준비되지 않았습니다. 강사가 초기화를 눌러야 합니다.</p>
        ) : (
          <div className="grid grid-3">
            <div className="stat"><p className="stat-label">상태</p><p className="stat-value">{game.status}</p></div>
            <div className="stat"><p className="stat-label">선택할 주제</p><p className="stat-value">{topicLabels[game.currentTopic]}</p></div>
            <div className="stat"><p className="stat-label">변경 속도</p><p className="stat-value">{game.changeInterval / 1000}초</p></div>
          </div>
        )}
      </section>

      <section className="card">
        <h2>단어판</h2>
        {words.length === 0 ? (
          <p>아직 단어가 없습니다.</p>
        ) : (
          <div className="grid grid-4">
            {words.map((word) => (
              <button
                key={word.id}
                onClick={() => handleWordClick(word)}
                disabled={game?.status !== "playing"}
                className="word-btn"
              >
                {word.text}
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
