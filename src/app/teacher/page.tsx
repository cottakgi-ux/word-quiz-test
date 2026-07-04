"use client";

import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { topicLabels } from "@/data/words";
import { database } from "@/lib/firebase";
import { getTopPlayers } from "@/lib/ranking";
import {
  endGame,
  refreshWords,
  resetGame,
  startGame,
  updateChangeInterval,
  updateTimeLeft,
  updateTopic,
} from "@/lib/gameService";
import { GameState, Topic } from "@/types/game";

const topicOptions: Topic[] = ["fruit", "animal", "country", "flower"];
const intervalOptions = [
  { label: "3초", value: 3000 },
  { label: "5초", value: 5000 },
  { label: "10초", value: 10000 },
];
const ADMIN_CODE = "admin";

export default function TeacherPage() {
  const [isTeacherEntered, setIsTeacherEntered] = useState(false);
  const [adminInput, setAdminInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [game, setGame] = useState<GameState | null>(null);
  const [message, setMessage] = useState("");

  const topPlayers = getTopPlayers(game?.players);

  useEffect(() => {
    if (!isTeacherEntered) return;

    const unsubscribe = onValue(ref(database, "game"), (snapshot) => {
      setGame(snapshot.val() as GameState | null);
    });

    return () => unsubscribe();
  }, [isTeacherEntered]);

  useEffect(() => {
    if (!game || game.status !== "playing") return;

    if (game.timeLeft <= 0) {
      endGame();
      return;
    }

    const timerId = window.setTimeout(() => {
      updateTimeLeft(game.timeLeft - 1);
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [game]);

  useEffect(() => {
    if (!game || game.status !== "playing") return;

    const wordTimerId = window.setInterval(() => {
      refreshWords();
    }, game.changeInterval);

    return () => window.clearInterval(wordTimerId);
  }, [game?.status, game?.changeInterval]);

  function handleTeacherEnter() {
    if (adminInput.trim() === ADMIN_CODE) {
      setIsTeacherEntered(true);
      setLoginError("");
      return;
    }
    setLoginError("입장 코드가 올바르지 않습니다.");
  }

  async function safeAction(action: () => Promise<void>, successMessage: string) {
    try {
      await action();
      setMessage(successMessage);
    } catch (error) {
      console.error(error);
      setMessage("Firebase 연결 또는 권한 설정을 확인하세요.");
    }
  }

  if (!isTeacherEntered) {
    return (
      <main className="teacher-bg" style={{ display: "grid", placeItems: "center", padding: 20 }}>
        <section className="teacher-card" style={{ width: "100%", maxWidth: 440 }}>
          <h1 style={{ fontSize: 34, margin: "0 0 8px" }}>강사 입장</h1>
          <p style={{ color: "#cbd5e1" }}>입장 코드를 입력하세요.</p>
          <input
            type="password"
            value={adminInput}
            onChange={(event) => setAdminInput(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && handleTeacherEnter()}
            placeholder="입장 코드"
            style={{ margin: "16px 0", color: "#0f172a" }}
          />
          {loginError && <p style={{ color: "#fca5a5" }}>{loginError}</p>}
          <button className="btn btn-yellow" style={{ width: "100%" }} onClick={handleTeacherEnter}>
            강사로 입장
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="teacher-bg">
      <div className="container">
        <h1 style={{ fontSize: 36, marginBottom: 8 }}>강사용 화면</h1>
        <p style={{ color: "#cbd5e1", marginBottom: 24 }}>주제, 속도, 시작, 종료, 초기화를 제어합니다.</p>

        <section className="teacher-card" style={{ marginBottom: 20 }}>
          <h2>현재 게임 상태</h2>
          <div className="grid grid-4">
            <div className="teacher-stat"><p className="stat-label">상태</p><p className="stat-value">{game?.status ?? "없음"}</p></div>
            <div className="teacher-stat"><p className="stat-label">주제</p><p className="stat-value">{game ? topicLabels[game.currentTopic] : "-"}</p></div>
            <div className="teacher-stat"><p className="stat-label">속도</p><p className="stat-value">{game ? `${game.changeInterval / 1000}초` : "-"}</p></div>
            <div className="teacher-stat"><p className="stat-label">남은 시간</p><p className="stat-value" style={{ color: game && game.timeLeft <= 10 ? "#fca5a5" : "white" }}>{game ? `${game.timeLeft}초` : "-"}</p></div>
          </div>
          {message && <p style={{ color: "#86efac", fontWeight: 700 }}>{message}</p>}
        </section>

        <section className="teacher-card" style={{ marginBottom: 20 }}>
          <h2>주제 선택</h2>
          <div className="row">
            {topicOptions.map((topic) => (
              <button
                key={topic}
                onClick={() => safeAction(() => updateTopic(topic), `주제가 ${topicLabels[topic]}로 변경되었습니다.`)}
                className={`btn ${game?.currentTopic === topic ? "btn-yellow" : "btn-gray"}`}
              >
                {topicLabels[topic]}
              </button>
            ))}
          </div>
        </section>

        <section className="teacher-card" style={{ marginBottom: 20 }}>
          <h2>단어 변경 속도</h2>
          <div className="row">
            {intervalOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => safeAction(() => updateChangeInterval(option.value), `단어 변경 속도가 ${option.label}로 설정되었습니다.`)}
                className={`btn ${game?.changeInterval === option.value ? "btn-yellow" : "btn-gray"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section className="teacher-card" style={{ marginBottom: 20 }}>
          <h2>게임 제어</h2>
          <div className="row">
            <button className="btn btn-gray" onClick={() => safeAction(resetGame, "게임이 초기화되었습니다.")}>초기화</button>
            <button className="btn btn-blue" onClick={() => safeAction(startGame, "60초 게임이 시작되었습니다.")}>게임 시작</button>
            <button className="btn btn-purple" onClick={() => safeAction(refreshWords, "단어가 새로 섞였습니다.")}>단어 섞기</button>
            <button className="btn btn-red" onClick={() => safeAction(endGame, "게임이 종료되었습니다.")}>게임 종료</button>
          </div>
        </section>

        {game?.status === "ended" && (
          <section className="card ended" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 30, marginTop: 0 }}>🎉 최종 TOP 3</h2>
            <div className="grid">
              {topPlayers.length === 0 ? <p>참가자가 없습니다.</p> : topPlayers.map((player, index) => (
                <div className="rank-item" key={player.id}>
                  <strong style={{ fontSize: 22 }}>{index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"} {player.name}</strong>
                  <strong style={{ fontSize: 24 }}>{player.score}점</strong>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="teacher-card">
          <h2>참가자 점수</h2>
          {!game?.players || Object.keys(game.players).length === 0 ? (
            <p style={{ color: "#cbd5e1" }}>아직 참가자가 없습니다.</p>
          ) : (
            <div className="grid">
              {Object.values(game.players).sort((a, b) => b.score - a.score).map((player) => (
                <div key={player.id} className="rank-item" style={{ color: "#0f172a" }}>
                  <span style={{ fontWeight: 800 }}>{player.name}</span>
                  <strong>{player.score}점</strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
